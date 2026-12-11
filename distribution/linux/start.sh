#!/bin/sh
set -eu
root=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd -P)
if [ "$(id -u)" -eq 0 ]; then
    printf '%s\n' '请使用桌面普通用户运行，不要用 sudo。' >&2
    exit 1
fi
export LD_LIBRARY_PATH="$root/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export QT_PLUGIN_PATH="$root/plugins"
export QTWEBENGINE_RESOURCES_PATH="$root/resources"
export QTWEBENGINE_LOCALES_PATH="$root/translations/qtwebengine_locales"
for arg do
    case "$arg" in
        --config-path|--config-path=*) exec "$root/bin/EZ4Connect" "$@" ;;
    esac
done
exec "$root/bin/EZ4Connect" --config-path "$root/ShanghaiTech.ini" "$@"
