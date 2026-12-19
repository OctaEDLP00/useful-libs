#!/usr/bin/env bash
set -euo pipefail

EXAMPLES_DIR="examples"
VITE_EXAMPLES="csvx-example date-example dom-example intl-example keyboard-example magnifying-glass-example permissions-example storage-example uri-example utils-example vanilla-i18n-example"
CLI_EXAMPLES="assert-example async-pool-example b2-example cache-example case-convert-example codec-example color-example commands-example compose-example cookie-example deep-merge-example diff-example emitter-example falsify-example fetch-retry-example geo-example graph-example hash-example http-status-example id-example logger-example logic-example mime-example morph-example mutex-example neocolors-example option-example patch-example promise-example query-cast-example queue-example regex-builder-example repeat-example result-example retry-example rl-example seedrandom-example semaphore-example slugify-example state-machine-example tree-example trie-example truncate-example types-example"
ALL_EXAMPLES="$VITE_EXAMPLES $CLI_EXAMPLES"

trap ctrl_c INT

ctrl_c() {
  tput cnorm # civis -> dont show cursor
  write_color -t "[!] Exiting..." -c Red -linesbefore 1
  exit 1
}

write_color() {
  # ==========================================
  # Mapas de Colores ANSI (PowerShell -> Bash)
  # ==========================================
  get_fg_code() {
    case "${1,,}" in
      black)       echo "0;30" ;;
      darkblue)    echo "0;34" ;;
      darkgreen)   echo "0;32" ;;
      darkcyan)    echo "0;36" ;;
      darkred)     echo "0;31" ;;
      darkmagenta) echo "0;35" ;;
      darkyellow)  echo "0;33" ;;
      gray)        echo "0;37" ;;
      darkgray)    echo "1;90" ;;
      blue)        echo "1;94" ;;
      green)       echo "1;92" ;;
      cyan)        echo "1;96" ;;
      red)         echo "1;91" ;;
      magenta)     echo "1;95" ;;
      yellow)      echo "1;93" ;;
      white)       echo "1;97" ;;
      *)           echo "0;37" ;; # Default Gray/White
    esac
  }

  get_bg_code() {
    case "${1,,}" in
      black)       echo "40" ;;
      darkblue)    echo "44" ;;
      darkgreen)   echo "42" ;;
      darkcyan)    echo "46" ;;
      darkred)     echo "41" ;;
      darkmagenta) echo "45" ;;
      darkyellow)  echo "43" ;;
      gray)        echo "47" ;;
      darkgray)    echo "100" ;;
      blue)        echo "104" ;;
      green)       echo "102" ;;
      cyan)        echo "106" ;;
      red)         echo "101" ;;
      magenta)     echo "105" ;;
      yellow)      echo "103" ;;
      white)       echo "107" ;;
      *)           echo "40" ;;
    esac
  }

  # Validador de banderas conocidas para no descartar textos que inicien con '-'
  is_option() {
    case "$1" in
      -t|-text|--text|\
      -c|-color|--color|-fgc|--fgc|\
      -b|-bg|-backgroundcolor|--backgroundcolor|-bgc|--bgc|\
      -starttab|-indent|--indent|\
      -startspaces|--startspaces|\
      -linesbefore|--linesbefore|\
      -linesafter|--linesafter|\
      -logfile|-l|--logfile|\
      -dateformat|-timeformat|--dateformat|\
      -logtime|--logtime|\
      -logretry|--logretry|\
      -showtime|--showtime|\
      -nonewline|--nonewline|\
      -noconsoleoutput|-hideconsole|--hideconsole|\
      -horizontalcenter|--horizontalcenter)
        return 0
        ;;
      *)
        return 1
        ;;
    esac
  }

  # ==========================================
  # Inicialización de Variables / Opciones
  # ==========================================
  local texts=()
  local colors=()
  local bg_colors=()
  local start_tabs=0
  local start_spaces=0
  local lines_before=0
  local lines_after=0
  local log_file=""
  local date_format="+%Y-%m-%d %H:%M:%S"
  local log_time=1
  local log_retry=2
  local show_time=0
  local no_new_line=0
  local no_console_output=0
  local horizontal_center=0

  # ==========================================
  # Parsing de Argumentos
  # ==========================================
  while [[ $# -gt 0 ]]; do
    case "$1" in
      -t|-text|--text)
        shift
        while [[ $# -gt 0 ]] && ! is_option "$1"; do texts+=("$1"); shift; done
        ;;
      -c|-color|--color|-fgc|--fgc)
        shift
        while [[ $# -gt 0 ]] && ! is_option "$1"; do colors+=("$1"); shift; done
        ;;
      -b|-bg|-backgroundcolor|--backgroundcolor|-bgc|--bgc)
        shift
        while [[ $# -gt 0 ]] && ! is_option "$1"; do bg_colors+=("$1"); shift; done
        ;;
      -starttab|-indent|--indent) start_tabs="$2"; shift 2 ;;
      -startspaces|--startspaces) start_spaces="$2"; shift 2 ;;
      -linesbefore|--linesbefore) lines_before="$2"; shift 2 ;;
      -linesafter|--linesafter) lines_after="$2"; shift 2 ;;
      -logfile|-l|--logfile) log_file="$2"; shift 2 ;;
      -dateformat|-timeformat|--dateformat) date_format="$2"; shift 2 ;;
      -logtime|--logtime) log_time="$2"; shift 2 ;;
      -logretry|--logretry) log_retry="$2"; shift 2 ;;
      -showtime|--showtime) show_time=1; shift ;;
      -nonewline|--nonewline) no_new_line=1; shift ;;
      -noconsoleoutput|-hideconsole|--hideconsole) no_console_output=1; shift ;;
      -horizontalcenter|--horizontalcenter) horizontal_center=1; shift ;;
      *) shift ;;
    esac
  done

  # Validar coincidencia de colores y fondos si ambos están definidos
  if [[ ${#bg_colors[@]} -gt 0 && ${#bg_colors[@]} -ne ${#colors[@]} ]]; then
    printf "\033[0;31mError: Color and background color counts do not match.\033[0m\n" >&2
    return 1
  fi

  # ==========================================
  # Salida por Consola
  # ==========================================
  if [[ $no_console_output -eq 0 ]]; then
    # Líneas en blanco antes
    for ((i=0; i<lines_before; i++)); do echo ""; done

    # Centrado horizontal
    if [[ $horizontal_center -eq 1 ]]; then
      local msg_len=0
      for txt in "${texts[@]}"; do msg_len=$((msg_len + ${#txt})); done
      local term_width=$(tput cols 2>/dev/null || echo 80)
      local center_pos=$(( (term_width - msg_len) / 2 ))
      if [[ $center_pos -gt 0 ]]; then
          printf "%*s" "$center_pos" ""
      fi
    fi

    # Tabulaciones de inicio
    for ((i=0; i<start_tabs; i++)); do printf "\t"; done

    # Espacios de inicio
    for ((i=0; i<start_spaces; i++)); do printf " "; done

    # Imprimir marca de tiempo
    if [[ $show_time -eq 1 ]]; then
      printf "[%s] " "$(date "$date_format")"
    fi

    # Color por defecto
    local default_fg=${colors[0]:-"White"}

    # Renderizado de texto con color
    for ((i=0; i<${#texts[@]}; i++)); do
      local current_txt="${texts[$i]}"
      local current_fg="${colors[$i]:-$default_fg}"
      local current_bg="${bg_colors[$i]:-}"

      local fg_code=$(get_fg_code "$current_fg")
      local ansi_code="${fg_code}"

      if [[ -n "$current_bg" ]]; then
        local bg_code=$(get_bg_code "$current_bg")
        ansi_code="${fg_code};${bg_code}"
      fi

      # Imprimir texto formateado
      printf "\033[%sm%s\033[0m" "$ansi_code" "$current_txt"
    done

    # Salto de línea final
    if [[ $no_new_line -eq 0 ]]; then
      echo ""
    fi

    # Líneas en blanco después
    for ((i=0; i<lines_after; i++)); do echo ""; done
  fi

  # ==========================================
  # Escritura en Archivo de Log
  # ==========================================
  if [[ ${#texts[@]} -gt 0 && -n "$log_file" ]]; then
    local full_text=""
    for txt in "${texts[@]}"; do full_text="${full_text}${txt}"; done

    local log_entry=""
    if [[ $log_time -eq 1 ]]; then
      log_entry="[$(date "$date_format")] ${full_text}"
    else
      log_entry="${full_text}"
    fi

    local saved=0
    local retry=0
    while [[ $saved -eq 0 && $retry -lt $log_retry ]]; do
      ((retry++))
      if echo "$log_entry" >> "$log_file" 2>/dev/null; then
        saved=1
      else
        if [[ $retry -eq $log_retry ]]; then
          printf "\033[0;33mWrite-Color - Could not write to log file. Reached $log_retry retries.\033[0m\n" >&2
        fi
      fi
    done
  fi
}

enter(){
  echo ""
}

show_examples() {
  local allExamples=$1
  for ex in $allExamples; do
    write_color -t "-  $ex" -c DarkGray
  done
}

usage() {
  write_color -t "Usage: $0 <example-name> [script]" -c Cyan
  enter
  show_examples "$ALL_EXAMPLES"
  enter
  write_color -t "For CLI examples, specify a script suffix:" -c Yellow
  write_color -t "- $0 rl-example basic           # runs example:basic" -c Gray
  write_color -t "- $0 rl-example installer       # runs example:installer" -c Gray
  write_color -t "- $0 rl-example autoskills      # runs example:autoskills" -c Gray
  write_color -t "- $0 neocolors-example example  # runs example" -c Gray
  enter
  write_color -t "For Vite examples, optional script (dev|build|preview):" -c Yellow
  write_color -t "- $0 date-example dev           # runs dev (default)" -c Gray
  exit 1
}

if [ $# -eq 0 ]; then
  usage
fi

NAME="$1"
SCRIPT=""
if [ $# -ge 2 ]; then
  SCRIPT="$2"
fi

# Validate
found=0
for ex in $ALL_EXAMPLES; do
  if [ "$ex" = "$NAME" ]; then
    found=1
    break
  fi
done

if [ "$found" -eq 0 ]; then
  write_color -t "Error: unknown example '$NAME'" -c Red
  usage
fi

EXAMPLE_DIR="$EXAMPLES_DIR/$NAME"

if [ ! -d "$EXAMPLE_DIR" ]; then
  write_color -t "Error: directory '$EXAMPLE_DIR' not found" -c Red
  exit 1
fi

# Check if it's a Vite (has index.html) or CLI project
if [ -f "$EXAMPLE_DIR/index.html" ]; then
  if [ -n "$SCRIPT" ]; then
    write_color -t "Starting Vite server for $NAME using script '$SCRIPT'..." -c Green
    exec pnpm --filter "$NAME" "$SCRIPT"
  else
    write_color -t "Starting Vite dev server for $NAME..." -c Green
    exec pnpm --filter "$NAME" dev
  fi
else
  write_color -t "Running CLI example $NAME..." -c Green
  if [ -n "$SCRIPT" ]; then
    # If a specific script suffix was provided, build the full script name
    if [[ "$SCRIPT" == example* ]]; then
      FULL_SCRIPT="$SCRIPT"
    else
      FULL_SCRIPT="example:$SCRIPT"
    fi

    # Validate the script exists in package.json
    valid=$(node -e "
      const p = require('./$EXAMPLE_DIR/package.json');
      const scripts = Object.keys(p.scripts || {});
      console.log(scripts.includes('$FULL_SCRIPT') ? 'yes' : 'no');
    ")

    if [ "$valid" = "yes" ]; then
      exec pnpm --filter "$NAME" "$FULL_SCRIPT"
    else
      write_color -t "Error: script '$FULL_SCRIPT' not found in $EXAMPLE_DIR/package.json" -c Red
      write_color -t "Available scripts:" -c Cyan
      node -e "const p=require('./$EXAMPLE_DIR/package.json'); Object.keys(p.scripts||{}).forEach(s=>console.log('  pnpm --filter $NAME', s))"
      exit 1
    fi
  else
    # No script specified — list available example scripts and pick the first
    AVAILABLE_SCRIPTS=$(node -e "
      const p = require('./$EXAMPLE_DIR/package.json');
      const scripts = Object.keys(p.scripts || {}).filter(s => s.startsWith('example'));
      console.log(scripts.join('\n'));
    ")

    if [ -n "$AVAILABLE_SCRIPTS" ]; then
      COUNT=$(echo "$AVAILABLE_SCRIPTS" | wc -l | tr -d ' ')
      if [ "$COUNT" -gt 1 ]; then
        write_color -t "Multiple example scripts available. Specify which one:" -c Cyan
        echo "$AVAILABLE_SCRIPTS" | while read -r s; do
          write_color -t "  $s" -c Gray
        done
        enter
        write_color -t "Usage: $0 $NAME <suffix>" -c Yellow
        write_color -t "Example: $0 $NAME basic" -c Gray
        exit 1
      else
        FULL_SCRIPT="$AVAILABLE_SCRIPTS"
        write_color -t "Running '$FULL_SCRIPT'..." -c Green
        exec pnpm --filter "$NAME" "$FULL_SCRIPT"
      fi
    else
      write_color -t "No example scripts found in $EXAMPLE_DIR/package.json" -c Yellow
      write_color -t "Available scripts:" -c Cyan
      node -e "const p=require('./$EXAMPLE_DIR/package.json'); Object.keys(p.scripts||{}).forEach(s=>console.log('  pnpm --filter $NAME', s))"
      exit 1
    fi
  fi
fi
