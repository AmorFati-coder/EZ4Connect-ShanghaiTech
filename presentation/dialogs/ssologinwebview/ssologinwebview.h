#ifndef SSOLOGINWEBVIEW_H
#define SSOLOGINWEBVIEW_H

#include <QDialog>
#include <QUrl>
#include <QString>
#include <QCloseEvent>

namespace Ui
{
class SsoLoginWebView;
}

class SsoLoginWebView : public QDialog
{
    Q_OBJECT

public:
    explicit SsoLoginWebView(QWidget *parent = nullptr);
    ~SsoLoginWebView() override;

    void setInitialUrl(const QUrl &url);
    void setCallbackServerUrl(const QUrl &url);
    void setShanghaiTechCredentials(const QString &username, const QString &password);
    QUrl currentUrl() const;

signals:
    void loginCompleted(const QString &url);

protected:
    void closeEvent(QCloseEvent *event) override;

private:
    void setupConnections();
    bool isCallbackUrl(const QUrl &url) const;
    void tryShanghaiTechAutoLogin(const QUrl &url);

    Ui::SsoLoginWebView *ui;
    QUrl callbackServerUrl;
    QString shanghaiTechUsername;
    QString shanghaiTechPassword;
    bool loginCompletedEmitted = false;
};

#endif // SSOLOGINWEBVIEW_H
