// Run: node --test tests/shanghaitech-cas-autologin.test.cjs
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const {test} = require("node:test");
const vm = require("node:vm");

const script = readFileSync(join(__dirname, "../resource/shanghaitech-cas-autologin.js"), "utf8");
const service = "https://vpn.shanghaitech.edu.cn/passport/v1/auth/cas?sfDomain=Shanghaitech.edu.cn";
const loginUrl = `https://ids.shanghaitech.edu.cn/authserver/login?service=${encodeURIComponent(service)}`;

function run(options = {}) {
    const events = [];
    const element = (rects = [true]) => ({getClientRects: () => rects});
    const field = (name, value = "") => ({
        ...element(), value,
        focus: () => events.push(`focus:${name}`),
        dispatchEvent: ({type}) => events.push(`${type}:${name}`),
    });
    const user = field("user", options.existingUsername);
    const pass = field("pass");
    const submit = {
        ...element(), hasAttribute: () => false,
        click: () => events.push("submit"),
    };
    const form = {
        method: "post", action: options.action ?? loginUrl,
        querySelector(selector) {
            return new Map([
                ['input[name="username"][type="text"]', user],
                ['input[name="passwordText"][type="password"]', pass],
                ["#login_submit", submit],
                ['input[name="captcha"]', element(options.challenge === "captcha" ? [true] : [])],
            ]).get(selector);
        },
    };
    const document = {
        querySelector: (selector) => selector === "form#pwdFromId" ? form
            : element(options.challenge === "slider" ? [true] : []),
    };
    const window = {location: {href: options.url ?? loginUrl}};
    window.top = options.iframe ? {} : window;
    vm.runInNewContext(`(${script})(credentials);`, {
        URL, Event, document, window, getComputedStyle: () => ({visibility: "visible"}),
        credentials: ["test-user", 'test-"pass\\word'],
    });
    return {user: user.value, pass: pass.value, events};
}

test("submits through the official form button after username validation", () => {
    assert.deepEqual(run(), {
        user: "test-user", pass: 'test-"pass\\word',
        events: ["focus:user", "input:user", "change:user", "focus:pass", "input:pass", "change:pass", "submit"],
    });
});

test("does not submit when the login page requests a CAPTCHA", () => {
    for (const challenge of ["captcha", "slider"]) {
        const result = run({challenge});
        assert.equal(result.user, "test-user");
        assert.ok(!result.events.includes("submit"));
    }
});

test("never fills a mismatched origin, CAS service, form action or embedded frame", () => {
    for (const options of [
        {url: loginUrl.replace("https:", "http:")},
        {url: loginUrl.replace(".edu.cn/authserver", ".edu.cn.evil.test/authserver")},
        {url: loginUrl.replace("/authserver/login", "/authserver/other")},
        {url: loginUrl.replace("vpn.shanghaitech.edu.cn", "other.example")},
        {url: loginUrl.replace("/authserver/login", ":444/authserver/login")},
        {action: loginUrl.replace("ids.shanghaitech.edu.cn", "other.example")},
        {action: loginUrl.replace("vpn.shanghaitech.edu.cn", "other.example")},
        {iframe: true},
    ]) {
        assert.deepEqual(run(options), {user: "", pass: "", events: []});
    }
});

test("does not replace user-entered credentials", () => {
    assert.deepEqual(run({existingUsername: "someone"}), {user: "someone", pass: "", events: []});
});
