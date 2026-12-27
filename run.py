#!/usr/bin/env python3
"""Avvia il server del gioco: python run.py"""
import argparse
import os
import shutil
import socket
import subprocess
import sys
import threading
import time
import webbrowser
from pathlib import Path

if sys.version_info < (3, 11):
    sys.exit("Serve Python 3.11 o più recente.")

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

try:
    import uvicorn
    import config
    from server.app import create_app
    from server.certs import ensure_cert
    from server.net import lan_ip
    from server.room import Room
except ImportError as err:
    sys.exit(f"Manca una libreria ({err.name}). Esegui: python -m pip install -r requirements.txt")


def find_chrome():
    """Percorso di Chrome, o None se non è installato."""
    if sys.platform == "win32":
        for var in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"):
            exe = Path(os.environ.get(var, "")) / "Google/Chrome/Application/chrome.exe"
            if os.environ.get(var) and exe.is_file():
                return str(exe)
    elif sys.platform == "darwin":
        exe = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
        return str(exe) if exe.is_file() else None
    return shutil.which("google-chrome") or shutil.which("chrome")


def open_tv(url):
    """Apre la pagina TV in Chrome (serve per il Chromecast), altrimenti nel browser predefinito."""
    chrome = find_chrome()
    if chrome:
        try:
            subprocess.Popen([chrome, url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return
        except OSError:
            pass
    print("  Chrome non trovato: apro il browser predefinito.", flush=True)
    webbrowser.open(url)


def stay_awake(on):
    """Windows: finché il gioco è aperto il PC non va in sospensione e non spegne lo schermo.

    Vale solo per questo programma, non cambia le impostazioni di Windows.
    """
    if sys.platform != "win32":
        return
    import ctypes
    continuous, system, display = 0x80000000, 0x1, 0x2
    ctypes.windll.kernel32.SetThreadExecutionState(continuous | system | display if on else continuous)


def already_open(port):
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=0.5):
            return True
    except OSError:
        return False


def main():
    parser = argparse.ArgumentParser(description=config.GAME_NAME)
    parser.add_argument("--ip", help="indirizzo IP del PC nella rete di casa")
    parser.add_argument("--port", type=int, default=config.PORT)
    parser.add_argument("--https", action="store_true",
                        help="HTTPS con certificato locale (serve per i sensori del telefono)")
    parser.add_argument("--no-browser", action="store_true", help="non aprire la pagina TV")
    parser.add_argument("--speed", type=float, default=1.0, help="solo per prove: accelera i tempi")
    parser.add_argument("--minigames", help="solo per prove: ordine dei minigiochi (id separati da virgola)")
    args = parser.parse_args()

    if already_open(args.port):          # secondo doppio clic: si torna alla partita, senza errori
        print(f"\n  {config.GAME_NAME} è già aperto: torno alla pagina TV.\n", flush=True)
        if not args.no_browser:
            open_tv(f"{'https' if args.https else 'http'}://127.0.0.1:{args.port}/tv")
        return

    ip = args.ip or lan_ip()
    scheme = "https" if args.https else "http"
    url = f"{scheme}://{ip}:{args.port}/"
    ssl = {}
    if args.https:
        cert, key = ensure_cert(ROOT / "certs", ip, config.GAME_NAME)
        ssl = {"ssl_certfile": cert, "ssl_keyfile": key}

    start = time.monotonic()
    order = args.minigames.split(",") if args.minigames else None
    room = Room(lambda: (time.monotonic() - start) * args.speed, url=url,
                speed=args.speed, minigame_order=order)
    tv = f"{scheme}://127.0.0.1:{args.port}/tv"
    if sys.platform == "win32":
        import ctypes
        ctypes.windll.kernel32.SetConsoleTitleW(config.GAME_NAME)
    print(f"\n  === {config.GAME_NAME} ===")
    print(f"  Pagina TV (su questo PC):  {tv}")
    print(f"  Telefoni (stessa Wi-Fi):   {url}")
    if ip == "127.0.0.1":
        print("  ATTENZIONE: rete non trovata, usa --ip per indicare l'indirizzo del PC.")
    print("  Ctrl+C per chiudere.\n", flush=True)
    if not args.no_browser:
        threading.Timer(1.0, open_tv, [tv]).start()
    stay_awake(True)
    try:
        uvicorn.run(create_app(room), host="0.0.0.0", port=args.port, log_level="warning",
                    ws_max_size=config.MAX_MESSAGE_BYTES * 4, **ssl)
    finally:
        stay_awake(False)


if __name__ == "__main__":
    main()
