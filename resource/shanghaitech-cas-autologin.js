function (credentials) {
    "use strict";

    const [username, password] = credentials;

    // Also validate in the isolated world: navigation can occur after the C++ check.
    const loginOrigin = "https://ids.shanghaitech.edu.cn";
    const loginPath = "/authserver/login";
    const login = new URL(window.location.href);
    if (window.top !== window || login.origin !== loginOrigin || login.pathname !== loginPath
        || login.username || login.password) {
        return;
    }
    const services = login.searchParams.getAll("service");
    if (services.length !== 1) return;
    let service;
    try {
        service = new URL(services[0]);
    } catch {
        return;
    }
    const domains = service.searchParams.getAll("sfDomain");
    if (service.origin !== "https://vpn.shanghaitech.edu.cn"
        || service.pathname !== "/passport/v1/auth/cas"
        || service.username || service.password
        || domains.length !== 1 || domains[0] !== "Shanghaitech.edu.cn") {
        return;
    }

    const form = document.querySelector("form#pwdFromId");
    if (!form || form.method !== "post") return;
    const action = new URL(form.action);
    const formServices = action.searchParams.getAll("service");
    if (action.origin !== loginOrigin || action.pathname !== loginPath
        || action.username || action.password
        || formServices.length !== 1 || formServices[0] !== services[0]) {
        return;
    }

    const visible = (element) => element && element.getClientRects().length > 0
        && getComputedStyle(element).visibility === "visible";
    const userField = form.querySelector('input[name="username"][type="text"]');
    const passField = form.querySelector('input[name="passwordText"][type="password"]');
    const submit = form.querySelector("#login_submit");
    if (!visible(userField) || !visible(passField) || !visible(submit)
        || userField.disabled || passField.disabled || userField.readOnly || passField.readOnly
        || userField.value || passField.value) {
        return;
    }

    const fill = (input, value) => {
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
    };
    userField.focus();
    fill(userField, username);
    passField.focus(); // Run the site's normal username validation on focusout.
    fill(passField, password);

    // Leave any challenge to the user; use the site's submit handler, not form.submit().
    if (window.location.href === login.href && form.action === action.href
        && form.method === "post" && visible(submit) && !submit.hasAttribute("disabled")
        && !visible(form.querySelector('input[name="captcha"]'))
        && !visible(document.querySelector("#sliderCaptchaDiv"))) {
        submit.click();
    }
}
