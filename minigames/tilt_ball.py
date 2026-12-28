import config
from minigames.base import Minigame, group_by, ms
from minigames.maze import Maze
from msg import Msg


def _unit(value):
    if type(value) not in (int, float) or value != value:
        return None
    return max(-1.0, min(1.0, float(value)))


class TiltBall(Minigame):
    id = "tilt_ball"
    name = "Labirinto"
    summary = "Trascina il joystick e porta la pallina all'uscita."
    rules = ("Ognuno ha sul telefono lo stesso labirinto e la sua pallina.",
             "Trascina il joystick per far rotolare la pallina.",
             "Vince chi arriva prima all'uscita, in basso a destra.")

    def start(self, now):
        self.end = now + config.BALL_DURATION
        self.maze = max(self._mazes(), key=lambda m: min(m.to_goal[(0, 0)], config.BALL_MIN_PATH))
        self.balls = {p: [0.5, 0.5, 0.0, 0.0] for p in self.pids}
        self.tilt = {p: (0.0, 0.0) for p in self.pids}
        self.finished = {}
        self.begin = self.last = now

    def _mazes(self):
        """Prova finché l'uscita è abbastanza lontana."""
        for _ in range(20):
            maze = Maze(config.BALL_COLS, config.BALL_ROWS, self.rng)
            yield maze
            if maze.to_goal[(0, 0)] >= config.BALL_MIN_PATH:
                return

    def handle(self, pid, data, now):
        if data.get("a") != "tilt":
            return
        x, y = _unit(data.get("x")), _unit(data.get("y"))
        if x is None or y is None:
            return
        self.tilt[pid] = (x, y)
        if abs(x) + abs(y) > 0.2:
            self.acted.add(pid)

    def set_connected(self, pid, connected, now):
        super().set_connected(pid, connected, now)
        if not connected and hasattr(self, "tilt"):
            self.tilt[pid] = (0.0, 0.0)

    def tick(self, now):
        if self.done:
            return
        elapsed = min(1.0, now - self.last)
        self.last = now
        steps = max(1, int(elapsed / 0.02) + 1)
        for pid in self.pids:
            if pid not in self.finished:
                self._move(pid, elapsed / steps, steps, now)
        waiting = [p for p in self.waiting_for(self.pids) if p not in self.finished]
        if now >= self.end or (self.finished and not waiting):
            self.done = True

    def _move(self, pid, dt, steps, now):
        x, y, vx, vy = self.balls[pid]
        ax, ay = self.tilt[pid]
        top = config.BALL_MAX_SPEED
        for _ in range(steps):
            vx += (ax * config.BALL_ACCEL - vx * config.BALL_FRICTION) * dt
            vy += (ay * config.BALL_ACCEL - vy * config.BALL_FRICTION) * dt
            vx, vy = max(-top, min(top, vx)), max(-top, min(top, vy))
            x, y, vx, vy = self.maze.collide(x + vx * dt, y + vy * dt, vx, vy, config.BALL_RADIUS)
            if abs(x - (self.maze.cols - 0.5)) < 0.3 and abs(y - (self.maze.rows - 0.5)) < 0.3:
                self.finished[pid] = now - self.begin
                break
        self.balls[pid] = [x, y, vx, vy]

    def _left(self, pid):
        """Caselle che mancano all'uscita."""
        if pid in self.finished:
            return 0
        x, y = self.balls[pid][:2]
        return self.maze.to_goal[(int(x), int(y))]

    def _progress(self, pid):
        total = self.maze.to_goal[(0, 0)]
        return round(max(0.0, 1 - self._left(pid) / total), 2) if total else 1.0

    def ranking(self):
        return group_by(self.pids, lambda p: (-self.finished.get(p, float("inf")), -self._left(p)))

    def score_text(self, pid):
        if pid in self.finished:
            return Msg("uscito in {0} s", f"{self.finished[pid]:.1f}")
        return Msg("a {0} caselle", self._left(pid))

    def _state(self):
        return {"deadline": ms(self.end), "cols": self.maze.cols, "rows": self.maze.rows,
                "maze": self.maze.cells, "r": config.BALL_RADIUS}

    def tv_state(self):
        return {"deadline": ms(self.end), "pids": self.pids,
                "progress": {p: self._progress(p) for p in self.pids},
                "finished": {p: round(t, 1) for p, t in self.finished.items()},
                "cols": self.maze.cols, "rows": self.maze.rows, "maze": self.maze.cells,
                "balls": {p: [round(b[0], 1), round(b[1], 1)] for p, b in self.balls.items()}}

    def phone_state(self, pid):
        state = self._state()
        x, y, vx, vy = self.balls.get(pid, [0.5, 0.5, 0.0, 0.0])
        # velocità, istante e costanti: il telefono anticipa il movimento (web/js/mg/ball.js)
        state.update(x=round(x, 2), y=round(y, 2), vx=round(vx, 2), vy=round(vy, 2), at=ms(self.last),
                     accel=config.BALL_ACCEL, friction=config.BALL_FRICTION, top=config.BALL_MAX_SPEED,
                     done=pid in self.finished)
        return state
