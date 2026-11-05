set shell := ["zsh", "-eu", "-o", "pipefail", "-c"]

_session := "sm"
_api_dir := justfile_directory() + "/../../python/fb-scrape/api"
_logfile := justfile_directory() + "/tmp/dev.log"

default:
    @just --list
    @echo ''
    @echo "branch: $(git branch --show-current 2>/dev/null || echo 'n/a')"

[group('setup')]
install:
    bun install

[group('develop')]
dev:
    bun run dev

[group('develop')]
preview:
    bun run preview

[group('develop')]
sync:
    bunx svelte-kit sync

# Launch API (top-left) + UI (top-right) + logs (bottom) in tmux, opens iTerm
[group('develop')]
tmux-dev:
    @if tmux has-session -t {{_session}} 2>/dev/null; then \
        echo "Session '{{_session}}' already running. Opening iTerm..."; \
        osascript -e 'tell application "iTerm" to create window with default profile command "/opt/homebrew/bin/tmux attach -t {{_session}}"'; \
    else \
        mkdir -p tmp && : > {{_logfile}}; \
        tmux new-session -d -s {{_session}} -c {{_api_dir}}; \
        tmux send-keys -t {{_session}} 'FB_SCRAPE_DB={{justfile_directory()}}/../../python/fb-scrape/data/fb_scrape.db uv run uvicorn main:app --reload --port 8000 2>&1 | awk "{print \"[API] \" \$0; fflush()}" | tee -a {{_logfile}}' Enter; \
        tmux split-window -h -t {{_session}} -c {{justfile_directory()}}; \
        tmux send-keys -t {{_session}} 'bun run dev 2>&1 | awk "{print \"[UI]  \" \$0; fflush()}" | tee -a {{_logfile}}' Enter; \
        tmux split-window -v -t {{_session}}:0.0 -c {{justfile_directory()}} -l 30%; \
        tmux send-keys -t {{_session}} 'tail -f {{_logfile}}' Enter; \
        tmux select-pane -t {{_session}}:0.2; \
        echo "Started tmux session '{{_session}}' with API, UI, and log tail"; \
        sleep 0.5; \
        osascript -e 'tell application "iTerm" to create window with default profile command "/opt/homebrew/bin/tmux attach -t {{_session}}"'; \
    fi

# Attach to the running tmux session
[group('develop')]
tmux-attach:
    @if tmux has-session -t {{_session}} 2>/dev/null; then \
        tmux attach -t {{_session}}; \
    else \
        echo "No session '{{_session}}' found. Use 'just tmux-dev' to start."; \
    fi

# Kill the tmux session
[group('develop')]
tmux-kill:
    @if tmux has-session -t {{_session}} 2>/dev/null; then \
        tmux kill-session -t {{_session}}; \
        rm -f {{_logfile}}; \
        echo "Killed session '{{_session}}'"; \
    else \
        echo "No session '{{_session}}' to kill."; \
    fi

# Restart: kill and relaunch
[group('develop')]
tmux-restart: tmux-kill tmux-dev

# Show recent merged dev output
[group('develop')]
tmux-logs:
    @if [ -f {{_logfile}} ]; then \
        tail -50 {{_logfile}}; \
    else \
        echo "No log file found. Is 'just tmux-dev' running?"; \
    fi

# Show tmux session status
[group('develop')]
tmux-status:
    @if tmux has-session -t {{_session}} 2>/dev/null; then \
        echo "Session '{{_session}}' is running"; \
        tmux list-panes -t {{_session}} -F "Pane #{pane_index}: #{pane_current_command}"; \
    else \
        echo "No session '{{_session}}' found."; \
    fi

[group('quality')]
lint:
    bun run lint

[group('quality')]
lint-fix:
    bun run lint:fix

[group('quality')]
typecheck:
    bun run check

[group('quality')]
test:
    bun run test --run --passWithNoTests

[group('quality')]
loc-check:
    #!/usr/bin/env zsh
    setopt null_glob
    eval "$(python3 -c "
    import json, shlex
    c = json.load(open('.quality.json'))
    print(f'WARN={c[\"loc\"][\"warn\"]}')
    print(f'ERROR={c[\"loc\"][\"error\"]}')
    g = c['globs']
    print(f'GLOBS=({shlex.join(g)})')
    ")"
    err=0
    for pattern in $GLOBS; do
        for f in ${~pattern}; do
            lines=$(wc -l < "$f")
            if (( lines > ERROR )); then echo "error: $f ($lines lines, max $ERROR)"; err=1
            elif (( lines > WARN )); then echo "warn: $f ($lines lines, target ≤$WARN)"; fi
        done
    done
    exit $err

[group('quality')]
dir-check:
    #!/usr/bin/env zsh
    setopt null_glob
    eval "$(python3 -c "
    import json, shlex
    c = json.load(open('.quality.json'))
    print(f'MAX={c[\"dir\"][\"max_files\"]}')
    g = c['globs']
    print(f'GLOBS=({shlex.join(g)})')
    ")"
    err=0
    typeset -A counts
    for pattern in $GLOBS; do
        for f in ${~pattern}; do
            dir=${f:h}
            counts[$dir]=$(( ${counts[$dir]:-0} + 1 ))
        done
    done
    for dir count in ${(kv)counts}; do
        if (( count > MAX )); then
            echo "error: $dir ($count files, max $MAX)"
            err=1
        fi
    done
    exit $err

[group('quality')]
check:
    #!/usr/bin/env zsh
    set -e
    echo '→ Running loc-check + dir-check + lint in parallel...'
    just loc-check &
    pid_loc=$!
    just dir-check &
    pid_dir=$!
    just lint &
    pid_lint=$!
    wait $pid_loc || exit 1
    wait $pid_dir || exit 1
    wait $pid_lint || exit 1
    echo '→ Running typecheck...'
    just typecheck
    echo '→ Running tests...'
    just test

[group('build')]
build:
    bun run build

[group('cleanup')]
clean:
    rm -rf .svelte-kit/ build/ node_modules/.cache/
