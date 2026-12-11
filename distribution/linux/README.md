# Linux x86_64 便携版

构建及验证环境为 Ubuntu 24.04 LTS（x86_64 桌面）。便携包包含 Qt 6.4.2、Qt WebEngine 和 `zju-connect` 1.3.1，仍使用系统的图形驱动及基础运行库。没有验证其他发行版或 ARM64。

1. 完整解压 `EZ4Connect-ShanghaiTech-linux-x86_64.tar.xz`。
2. 把自己的 `env` 放在解压目录顶层（与 `start.sh`、`ShanghaiTech.ini` 同目录）。包内只提供空白 `env.example`。
3. 从解压目录执行 `./start.sh`。不要以 root 运行。学校要求验证码或短信验证时，请在窗口中手动完成。

要改为手动发起连接，在 `ShanghaiTech.ini` 中设置 `ConnectAfterStart=false`。默认不改变系统代理。程序支持用 `./start.sh --config-path /path/to/profile.ini` 显式指定其他配置。

如果程序报告缺少系统库，按文件名在发行版的包管理器中安装对应运行库。桌面环境需要 X11、Xwayland 或 Wayland，并应允许 Qt WebEngine 使用操作系统沙箱；启动脚本不会禁用沙箱。

## 源码及构建

Ubuntu 24.04 上可用 Qt 6.4.2 的 `qt6-base-dev`、`qt6-svg-dev`、`qt6-5compat-dev`、`qt6-webengine-dev` 与 CMake 构建：

```sh
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DBUILD_TESTING=OFF -DREL_VER=1.9.1-ShanghaiTech
cmake --build build --parallel
```

打包使用本目录的 `start.sh`、`qt.conf` 和相邻 `windows` 目录的公开配置模板。发行包布局：`bin/` 下为 `EZ4Connect`、`zju-connect` 和 `qt.conf`；`lib/`、`plugins/`、`libexec/`、`resources/`、`translations/` 为运行库与数据。Qt 与其 WebEngine 来自 [Ubuntu Noble 源包](https://launchpad.net/ubuntu/noble/+source/qt6-webengine)，VPN 核心来自 [zju-connect v1.3.1](https://github.com/Mythologyli/zju-connect/tree/v1.3.1)。
