"""Nome del gioco nelle pagine e apertura della TV in Chrome."""
from fastapi.testclient import TestClient

import config
import run
from server.app import create_app
from server.room import Room


def test_game_name_in_pages():
    client = TestClient(create_app(Room(lambda: 0.0, url="http://x/")))
    for path in ("/", "/tv"):
        body = client.get(path).text
        assert f"<title>{config.GAME_NAME}" in body
        assert "{{" not in body


def test_tv_opens_in_chrome(monkeypatch):
    calls = []
    monkeypatch.setattr(run, "find_chrome", lambda: "chrome.exe")
    monkeypatch.setattr(run.subprocess, "Popen", lambda args, **kw: calls.append(args))
    monkeypatch.setattr(run.webbrowser, "open", lambda url: calls.append("default"))
    run.open_tv("http://127.0.0.1:8000/tv")
    assert calls == [["chrome.exe", "http://127.0.0.1:8000/tv"]]


def test_falls_back_without_chrome(monkeypatch):
    calls = []
    monkeypatch.setattr(run, "find_chrome", lambda: None)
    monkeypatch.setattr(run.webbrowser, "open", calls.append)
    run.open_tv("u")
    assert calls == ["u"]
