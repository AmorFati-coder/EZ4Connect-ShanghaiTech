# Windows x64 构建

本分支基于 [EZ4Connect `c56e167`](https://github.com/chenx-dust/EZ4Connect/tree/c56e167)，保留上游许可证。此目录中的 `ShanghaiTech.ini` 和 `env.example` 是可公开的模板。

在 x64 Windows 上，使用 Visual Studio 2022 C++ 工具链、CMake 和 Qt 6.10.3 的 `msvc2022_64` 桌面套件，安装 Qt 5 Compatibility、Qt SVG、Qt WebEngine 及其依赖。在 Qt 命令提示符中运行：

```powershell
cmake -S . -B build -G "Visual Studio 17 2022" -A x64 -DCMAKE_PREFIX_PATH="$env:QTDIR" -DBUILD_TESTING=OFF -DREL_VER=1.9.1-ShanghaiTech
cmake --build build --config Release
mkdir portable
Copy-Item build/Release/EZ4Connect.exe portable/
windeployqt --release portable/EZ4Connect.exe
Copy-Item distribution/windows/ShanghaiTech.ini, distribution/windows/env.example, resource/qt.conf portable/
Copy-Item libs/wintun/bin/amd64/wintun.dll portable/
```

将 [zju-connect v1.3.1](https://github.com/Mythologyli/zju-connect/tree/v1.3.1) 的 Windows amd64 `zju-connect.exe` 放入同一目录。可在该版本核心源码中运行 `go build -trimpath -ldflags '-s -w -buildid= -X main.zjuConnectVersion=v1.3.1' -o zju-connect.exe .`（目标环境 `GOOS=windows`、`GOARCH=amd64`、`CGO_ENABLED=0`）。只在本地使用时添加个人 `env`，不要将其打包。

发行包中包含的运行库与依赖来源：

- [Qt 6.10.3 源码](https://download.qt.io/archive/qt/6.10/6.10.3/single/)（含 Qt WebEngine 及附带的 Chromium 源码）。
- [zju-connect v1.3.1 源码](https://github.com/Mythologyli/zju-connect/tree/v1.3.1)。
- [Wintun 源码及许可](https://www.wintun.net/)，上游 EZ4Connect 在 `libs/wintun` 中包含许可证与分发文件。
- 微软 Visual C++ x64 Redistributable 运行库。

Windows 发行包采用 Qt 6.10.3 与 Clang 18/MSVC ABI 交叉编译。已校验可执行文件、随包 DLL 的导入及 ZIP 完整性，未在原生 Windows 上实测登录。
