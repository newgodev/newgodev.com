"""GTA Neon City exam launcher. Run it inside Thonny (Run > Run current script) or paste the
one-liner from https://newgodev.com/nc9k4x/ into Thonny's editor.

What it does, all for the current user only (no admin rights, nothing outside your own folders):
  1. finds a Python 3.9+ with tkinter (the one running this script, else Thonny / python.org / Store),
  2. downloads the game pack named by manifest.json from newgodev.com (resumable, sha256-checked,
     one part at a time, each part is deleted after it is unpacked to save disk),
  3. makes sure pip exists (ensurepip --user) and installs ursina / panda3d / pillow / numpy
     with ``pip install --user``,
  4. starts the game and closes itself.

Run it again any time: an installed, up-to-date copy just starts. Command-line options (optional):
--lite (only the parts needed to run), --direct (skip the menu), --no-launch, --no-deps, --reinstall,
--console, --manifest URL, --home DIR. Environment: NEON_HOME, NEON_MANIFEST_URL.
Keep this file Python 3.7 syntax compatible (it may be started by an old Thonny first).
"""
import hashlib
import json
import os
import queue
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile

try:
    import tkinter as tk
    from tkinter import messagebox, ttk
except ImportError:
    tk = None
    messagebox = None
    ttk = None

TITLE = "GTA Neon City"
SLUG = "nc9k4x"
SITE = "https://newgodev.com/" + SLUG + "/"
DEFAULT_MANIFEST = SITE + "manifest.json"
LAUNCHER_URL = SITE + "launcher.py"
MIN_PYTHON = (3, 9)
CHUNK = 1 << 20
SLACK_BYTES = 300 << 20
USER_AGENT = "NeonCityLauncher/1"

BG = "#0b0b16"
FG = "#dfe6ff"
ACCENT = "#00e5ff"
WARN = "#ffb300"


class LauncherError(Exception):
    pass


def have_tk(py):
    code = "import tkinter,sys;sys.exit(0 if sys.version_info>=%r else 3)" % (MIN_PYTHON,)
    try:
        return subprocess.call([py, "-c", code], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                               stderr=subprocess.DEVNULL, creationflags=no_window()) == 0
    except OSError:
        return False


def no_window():
    return getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0


def python_candidates():
    """Interpreters worth trying, most likely first. Only user-level locations; nothing is installed."""
    out = [sys.executable]
    local = os.environ.get("LOCALAPPDATA", "")
    roots = [os.path.join(local, "Programs", "Thonny"), os.path.join(os.environ.get("ProgramFiles", ""), "Thonny"),
             os.path.join(os.environ.get("ProgramFiles(x86)", ""), "Thonny"),
             os.path.join(os.path.expanduser("~"), "Thonny")]
    for root in roots:
        out.append(os.path.join(root, "python.exe"))
    py_dir = os.path.join(local, "Programs", "Python")
    if os.path.isdir(py_dir):
        for name in sorted(os.listdir(py_dir), reverse=True):
            out.append(os.path.join(py_dir, name, "python.exe"))
    out.append(os.path.join(local, "Microsoft", "WindowsApps", "python.exe"))
    for name in ("python3", "python"):
        found = shutil.which(name)
        if found:
            out.append(found)
    seen, result = set(), []
    for path in out:
        key = os.path.normcase(os.path.abspath(path)) if path else ""
        if path and key not in seen and os.path.isfile(path):
            seen.add(key)
            result.append(path)
    return result


def python_ok_here():
    return sys.version_info[:2] >= MIN_PYTHON and tk is not None


def find_python():
    if python_ok_here():
        return sys.executable
    for path in python_candidates():
        if path != sys.executable and have_tk(path):
            return path
    return None


def window_python(py):
    """pythonw.exe (no console window) next to ``py`` when it exists."""
    if os.name != "nt":
        return py
    pyw = os.path.join(os.path.dirname(py), "pythonw.exe")
    return pyw if os.path.isfile(pyw) else py


def is_writable_dir(path):
    try:
        os.makedirs(path, exist_ok=True)
        probe = os.path.join(path, ".write-test-%d" % os.getpid())
        with open(probe, "w") as fh:
            fh.write("x")
        os.remove(probe)
        return True
    except OSError:
        return False


def free_bytes(path):
    probe = os.path.abspath(path)
    while probe and not os.path.exists(probe):
        parent = os.path.dirname(probe)
        if parent == probe:
            break
        probe = parent
    try:
        return shutil.disk_usage(probe).free
    except OSError:
        return 0


def home_candidates(explicit=None):
    out = []
    for value in (explicit, os.environ.get("NEON_HOME")):
        if value:
            out.append(os.path.abspath(os.path.expanduser(value)))
    local = os.environ.get("LOCALAPPDATA")
    if local:
        out.append(os.path.join(local, "NeonCity"))
    home = os.path.expanduser("~")
    out.extend([os.path.join(home, "NeonCity"), os.path.join(home, "Documents", "NeonCity"),
                os.path.join(home, "Desktop", "NeonCity"), os.path.join(tempfile.gettempdir(), "NeonCity")])
    seen, result = set(), []
    for path in out:
        key = os.path.normcase(path)
        if key not in seen:
            seen.add(key)
            result.append(path)
    return result


def find_existing_home(explicit=None):
    for path in home_candidates(explicit):
        if os.path.isfile(os.path.join(path, "state.json")):
            return path
    return None


def pick_home(need, explicit=None):
    best, best_free = None, -1
    for path in home_candidates(explicit):
        if not is_writable_dir(path):
            continue
        free = free_bytes(path)
        if free >= need:
            return path
        if free > best_free:
            best, best_free = path, free
    if best is None:
        raise LauncherError("No writable folder found for the game. Try: --home D:\\NeonCity (any folder you can write to).")
    raise LauncherError("Not enough free disk space: need about %s, the best folder (%s) has %s free.\n"
                        "Free some space or use a USB drive: --home E:\\NeonCity"
                        % (human(need), best, human(best_free)))


def human(num):
    num = float(num)
    for unit in ("B", "KB", "MB", "GB"):
        if num < 1024 or unit == "GB":
            return ("%.0f %s" if unit in ("B", "KB") else "%.1f %s") % (num, unit)
        num /= 1024.0
    return "%.1f GB" % num


def read_json(path, default):
    try:
        with open(path, "r", encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return default


def write_json(path, data):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=1)
    os.replace(tmp, path)


class Log:
    def __init__(self):
        self.path = os.path.join(tempfile.gettempdir(), "neon_launcher.log")

    def move_to(self, home):
        self.path = os.path.join(home, "launcher.log")

    def __call__(self, text):
        try:
            if os.path.exists(self.path) and os.path.getsize(self.path) > 512 * 1024:
                os.remove(self.path)
            with open(self.path, "a", encoding="utf-8", errors="replace") as fh:
                fh.write("%s  %s\n" % (time.strftime("%Y-%m-%d %H:%M:%S"), text))
        except OSError:
            pass


class Progress:
    """Thread-safe status holder. Worker calls ``update``; the UI loop reads ``snapshot``."""

    def __init__(self):
        self.lock = threading.Lock()
        self.title = "Starting..."
        self.detail = ""
        self.frac = 0.0

    def update(self, title=None, detail=None, frac=None):
        with self.lock:
            if title is not None:
                self.title = title
            if detail is not None:
                self.detail = detail
            if frac is not None:
                self.frac = max(0.0, min(1.0, frac))

    def snapshot(self):
        with self.lock:
            return self.title, self.detail, self.frac


def fetch_manifest(url, log):
    last = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Cache-Control": "no-cache"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            if not isinstance(data.get("parts"), list) or not data["parts"]:
                raise LauncherError("manifest has no parts")
            return data
        except (urllib.error.URLError, OSError, ValueError, LauncherError) as exc:
            last = exc
            log("manifest attempt %d failed: %s" % (attempt + 1, exc))
            time.sleep(1.5 * (attempt + 1))
    raise LauncherError("Could not read %s\n%s\nCheck the internet connection / school proxy, then run again." % (url, last))


def part_urls(manifest, manifest_url, part):
    if part.get("url"):
        return [urllib.parse.urljoin(manifest_url, part["url"])]
    bases = [manifest.get("base") or ""] + list(manifest.get("mirrors") or [])
    return [urllib.parse.urljoin(urllib.parse.urljoin(manifest_url, b or "."), part["file"]) for b in bases]


def sha256_file(path, on_bytes=None):
    digest = hashlib.sha256()
    with open(path, "rb") as fh:
        while True:
            block = fh.read(CHUNK)
            if not block:
                break
            digest.update(block)
            if on_bytes:
                on_bytes(len(block))
    return digest.hexdigest()


def download_part(urls, dest, size, sha, on_bytes, log):
    """Resumable download to ``dest`` (kept as dest + '.part' until verified)."""
    part_path = dest + ".part"
    last = None
    for attempt in range(8):
        url = urls[attempt % len(urls)]
        have = os.path.getsize(part_path) if os.path.exists(part_path) else 0
        if have > size:
            os.remove(part_path)
            have = 0
        try:
            if have < size:
                headers = {"User-Agent": USER_AGENT}
                if have:
                    headers["Range"] = "bytes=%d-" % have
                with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=40) as resp:
                    if have and resp.status != 206:
                        have = 0
                    mode = "ab" if have else "wb"
                    if mode == "wb":
                        on_bytes(-1)
                    with open(part_path, mode) as out:
                        while True:
                            block = resp.read(CHUNK)
                            if not block:
                                break
                            out.write(block)
                            on_bytes(len(block))
            got = os.path.getsize(part_path)
            if got != size:
                raise LauncherError("size %d, expected %d" % (got, size))
            if sha256_file(part_path) != sha:
                os.remove(part_path)
                on_bytes(-1)
                raise LauncherError("sha256 mismatch (file corrupted in transit)")
            os.replace(part_path, dest)
            return
        except (urllib.error.URLError, OSError, LauncherError) as exc:
            last = exc
            log("download %s attempt %d failed: %s" % (url, attempt + 1, exc))
            time.sleep(min(30, 2 ** attempt))
    raise LauncherError("Download of %s failed after several tries:\n%s" % (os.path.basename(dest), last))


def safe_target(root, name):
    target = os.path.normpath(os.path.join(root, name))
    root_n = os.path.normpath(root)
    if target != root_n and not target.startswith(root_n + os.sep):
        raise LauncherError("unsafe path in archive: %s" % name)
    return target


def extract_part(zip_path, game_dir, on_bytes):
    with zipfile.ZipFile(zip_path) as zf:
        for info in zf.infolist():
            target = safe_target(game_dir, info.filename)
            if info.is_dir():
                os.makedirs(target, exist_ok=True)
                continue
            os.makedirs(os.path.dirname(target), exist_ok=True)
            with zf.open(info) as src, open(target, "wb") as dst:
                while True:
                    block = src.read(CHUNK)
                    if not block:
                        break
                    dst.write(block)
                    on_bytes(len(block))


def stream_command(cmd, cwd, on_line, log):
    env = os.environ.copy()
    env["PIP_DISABLE_PIP_VERSION_CHECK"] = "1"
    env["PYTHONIOENCODING"] = "utf-8:replace"
    proc = subprocess.Popen(cmd, cwd=cwd, env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, universal_newlines=True, encoding="utf-8", errors="replace",
                            creationflags=no_window())
    tail = []
    for line in proc.stdout:
        line = line.rstrip()
        if line:
            log("  " + line)
            tail.append(line)
            del tail[:-15]
            on_line(line)
    return proc.wait(), "\n".join(tail)


def install_dependencies(py, game_dir, progress, log):
    progress.update(title="Installing Python packages (one time, your account only)", detail="checking...")
    code, tail = stream_command([py, "-B", os.path.join(game_dir, "main.py"), "--install-deps"], game_dir,
                                lambda line: progress.update(detail=line[:150]), log)
    if code != 0:
        raise LauncherError(
            "Python packages could not be installed.\n\n%s\n\nBy hand: in Thonny open Tools > Manage packages, "
            "install  ursina  panda3d  pillow  numpy  one by one, then run this launcher again." % tail)


def plan_parts(manifest, state, lite):
    done = state.get("done", {})
    parts = [p for p in manifest["parts"] if (p.get("required") or not lite)]
    pending = [p for p in parts if done.get(p["file"]) != p["sha256"]]
    return parts, pending


def sync_game(manifest, manifest_url, home, lite, progress, log):
    state_path = os.path.join(home, "state.json")
    state = read_json(state_path, {})
    game_dir = os.path.join(home, "game")
    dl_dir = os.path.join(home, "download")
    os.makedirs(game_dir, exist_ok=True)
    os.makedirs(dl_dir, exist_ok=True)
    parts, pending = plan_parts(manifest, state, lite)
    if not pending:
        return game_dir
    total = float(sum(int(p["size"]) + int(p.get("unpacked", p["size"])) for p in pending))
    started = time.time()
    finished_units = [0.0]
    net_bytes = [0]
    for index, part in enumerate(pending, 1):
        size, sha = int(part["size"]), part["sha256"]
        unpacked = int(part.get("unpacked", size))
        label = "Part %d of %d: %s" % (index, len(pending), part["file"])
        got = [0]

        def on_download(n, label=label):
            if n < 0:
                finished_units[0] -= got[0]
                net_bytes[0] -= got[0]
                got[0] = 0
                return
            got[0] += n
            finished_units[0] += n
            net_bytes[0] += n
            elapsed = max(0.5, time.time() - started)
            speed = net_bytes[0] / elapsed
            left = (total - finished_units[0]) / max(1.0, speed * 1.5)
            progress.update(title="Downloading " + label,
                            detail="%s of %s    %s/s    about %d min left"
                            % (human(got[0]), human(size), human(speed), int(left // 60) + 1),
                            frac=finished_units[0] / total)

        zip_path = os.path.join(dl_dir, part["file"])
        progress.update(title="Downloading " + label, detail="starting...")
        download_part(part_urls(manifest, manifest_url, part), zip_path, size, sha, on_download, log)
        ex = [0]

        def on_extract(n, label=label):
            ex[0] += n
            finished_units[0] += n
            progress.update(title="Unpacking " + label, detail="%s of %s" % (human(ex[0]), human(unpacked)),
                            frac=finished_units[0] / total)

        extract_part(zip_path, game_dir, on_extract)
        finished_units[0] += max(0, unpacked - ex[0])
        os.remove(zip_path)
        state.setdefault("done", {})[part["file"]] = sha
        state["version"] = manifest.get("version", "")
        write_json(state_path, state)
        log("part done %s" % part["file"])
    state["complete"] = not lite and len(plan_parts(manifest, state, False)[1]) == 0
    write_json(state_path, state)
    return game_dir


def launch_game(py, game_dir, direct, log):
    main_py = os.path.join(game_dir, "main.py")
    if not os.path.isfile(main_py):
        raise LauncherError("main.py is missing in %s. Run the launcher again (or with --reinstall)." % game_dir)
    cmd = [window_python(py), main_py]
    if direct:
        cmd.append("--game")
    env = os.environ.copy()
    env["PYTHONIOENCODING"] = "utf-8:replace"
    kwargs = {"cwd": game_dir, "env": env, "stdin": subprocess.DEVNULL, "stdout": subprocess.DEVNULL,
              "stderr": subprocess.DEVNULL}
    if os.name == "nt":
        base = getattr(subprocess, "DETACHED_PROCESS", 8) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 512)
        try:
            subprocess.Popen(cmd, creationflags=base | 0x01000000, **kwargs)
            return
        except OSError:
            subprocess.Popen(cmd, creationflags=base, **kwargs)
            return
    kwargs["start_new_session"] = True
    subprocess.Popen(cmd, **kwargs)
    log("launched %r" % (cmd,))


def run_job(opts, progress, log):
    """Everything that can take time. Returns (python, game_dir)."""
    progress.update(title="Looking for Python...", detail="")
    py = find_python()
    if not py:
        raise LauncherError("No Python 3.9+ with tkinter found for your account.\nOpen Thonny 4.x (it brings its own Python) "
                            "and run this launcher from there.")
    log("python %s" % py)
    explicit = opts.get("home")
    manifest, manifest_url, home = None, opts["manifest"], find_existing_home(explicit)
    if opts.get("reinstall") and home:
        shutil.rmtree(os.path.join(home, "game"), ignore_errors=True)
        try:
            os.remove(os.path.join(home, "state.json"))
        except OSError:
            pass
    progress.update(title="Checking for the newest pack...", detail=manifest_url)
    try:
        manifest = fetch_manifest(manifest_url, log)
    except LauncherError:
        if not home or not os.path.isfile(os.path.join(home, "game", "main.py")):
            raise
        log("offline: starting the installed copy")
        progress.update(title="Offline: starting the installed copy", detail="")
        return py, os.path.join(home, "game")
    state = read_json(os.path.join(home, "state.json"), {}) if home else {}
    pending = plan_parts(manifest, state, opts.get("lite"))[1]
    need = sum(int(p.get("unpacked", p["size"])) for p in pending) + max([int(p["size"]) for p in pending] or [0]) + SLACK_BYTES
    if not home:
        home = pick_home(need, explicit)
    elif pending and free_bytes(home) < need:
        raise LauncherError("Not enough free disk space in %s: need about %s, %s free." % (home, human(need), human(free_bytes(home))))
    log.move_to(home)
    log("home %s pending=%d need=%d" % (home, len(pending), need))
    game_dir = sync_game(manifest, manifest_url, home, opts.get("lite"), progress, log)
    if not opts.get("no_deps"):
        install_dependencies(py, game_dir, progress, log)
    return py, game_dir


class ConsoleUi:
    def run(self, job, progress):
        result = {}

        def work():
            try:
                result["value"] = job()
            except BaseException as exc:
                result["error"] = exc

        worker = threading.Thread(target=work, daemon=True)
        worker.start()
        last = None
        while worker.is_alive():
            title, detail, frac = progress.snapshot()
            line = "%3d%%  %s  %s" % (frac * 100, title, detail)
            if line != last:
                print(line)
                last = line
            time.sleep(1.0)
        worker.join()
        if "error" in result:
            raise result["error"]
        return result["value"]

    def info(self, text):
        print(text)

    def fail(self, text):
        print("ERROR: " + text, file=sys.stderr)
        return False


class WindowUi:
    def __init__(self):
        self.root = tk.Tk()
        root = self.root
        root.title("%s - first run setup" % TITLE)
        root.configure(bg=BG)
        root.resizable(False, False)
        w, h = 620, 210
        root.geometry("%dx%d+%d+%d" % (w, h, root.winfo_screenwidth() // 2 - w // 2, root.winfo_screenheight() // 2 - h // 2))
        tk.Label(root, text=TITLE, bg=BG, fg=ACCENT, font=("Segoe UI", 16, "bold")).pack(pady=(14, 0))
        tk.Label(root, text="Installs for your account only. No admin rights needed. 只裝喺你自己嘅帳戶，唔使管理員。",
                 bg=BG, fg=FG, font=("Segoe UI", 9)).pack()
        self.title = tk.Label(root, text="", bg=BG, fg=FG, font=("Segoe UI", 11, "bold"), wraplength=580)
        self.title.pack(pady=(14, 2))
        self.detail = tk.Label(root, text="", bg=BG, fg=WARN, font=("Consolas", 9), wraplength=580, height=2)
        self.detail.pack()
        self.bar = ttk.Progressbar(root, mode="determinate", length=560, maximum=1000)
        self.bar.pack(pady=6)
        root.protocol("WM_DELETE_WINDOW", self._close)

    def _close(self):
        self.root.destroy()
        os._exit(0)

    def run(self, job, progress):
        result = {}

        def work():
            try:
                result["value"] = job()
            except BaseException as exc:
                result["error"] = exc

        worker = threading.Thread(target=work, daemon=True)
        worker.start()

        def tick():
            title, detail, frac = progress.snapshot()
            self.title.configure(text=title)
            self.detail.configure(text=detail)
            self.bar["value"] = frac * 1000
            if worker.is_alive():
                self.root.after(150, tick)
            else:
                self.root.quit()

        self.root.after(100, tick)
        self.root.mainloop()
        worker.join()
        if "error" in result:
            raise result["error"]
        return result["value"]

    def info(self, text):
        self.title.configure(text=text)
        self.detail.configure(text="")
        self.bar["value"] = 1000
        self.root.update()
        time.sleep(2.5)
        self.root.destroy()

    def fail(self, text):
        try:
            again = messagebox.askretrycancel(TITLE, text + "\n\nRetry? / 再試?", parent=self.root)
        except tk.TclError:
            again = False
        if not again:
            self.root.destroy()
        return again


def parse_args(argv):
    opts = {"manifest": os.environ.get("NEON_MANIFEST_URL") or DEFAULT_MANIFEST}
    i = 0
    while i < len(argv):
        arg = argv[i]
        if arg in ("--lite", "--direct", "--no-launch", "--no-deps", "--reinstall", "--console"):
            opts[arg[2:].replace("-", "_")] = True
        elif arg in ("--manifest", "--home") and i + 1 < len(argv):
            opts[arg[2:]] = argv[i + 1]
            i += 1
        else:
            raise LauncherError("unknown option %s" % arg)
        i += 1
    return opts


def relaunch_with(py, opts_argv, log):
    """This interpreter is too old / has no tkinter: run the same launcher under ``py``."""
    path = globals().get("__file__")
    if path and os.path.isfile(path):
        cmd = [py, path] + opts_argv
    else:
        cmd = [py, "-c", "import urllib.request as u;exec(u.urlopen(%r).read().decode('utf-8'))" % LAUNCHER_URL] + opts_argv
    log("relaunch %r" % (cmd,))
    return subprocess.call(cmd)


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    log = Log()
    try:
        opts = parse_args(argv)
    except LauncherError as exc:
        print(exc, file=sys.stderr)
        return 2
    if not python_ok_here() and not opts.get("console"):
        py = find_python()
        if py and py != sys.executable:
            return relaunch_with(py, argv, log)
    use_window = tk is not None and not opts.get("console")
    ui = None
    if use_window:
        try:
            ui = WindowUi()
        except tk.TclError:
            ui = None
    if ui is None:
        ui = ConsoleUi()
    progress = Progress()
    while True:
        try:
            py, game_dir = ui.run(lambda: run_job(opts, progress, log), progress)
        except BaseException as exc:
            if isinstance(exc, (KeyboardInterrupt, SystemExit)):
                raise
            log("FAILED: %r" % (exc,))
            text = str(exc) if isinstance(exc, LauncherError) else "%s: %s" % (type(exc).__name__, exc)
            text += "\n\nLog: " + log.path
            if ui.fail(text):
                opts["reinstall"] = False
                continue
            return 1
        break
    if opts.get("no_launch"):
        ui.info("Ready: %s" % game_dir)
        return 0
    try:
        launch_game(py, game_dir, opts.get("direct"), log)
    except (OSError, LauncherError) as exc:
        log("launch failed: %r" % (exc,))
        ui.fail("Could not start the game: %s\n\nLog: %s" % (exc, log.path))
        return 1
    ui.info("Starting %s... 遊戲開緊..." % TITLE)
    return 0


if __name__ == "__main__":
    sys.exit(main())
