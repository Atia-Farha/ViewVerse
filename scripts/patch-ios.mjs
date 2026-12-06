import fs from 'node:fs';

// ponytail: inject iOS keep-awake bridge into existing AppDelegate.swift to avoid editing project.pbxproj
const appDelegatePath = 'ios/App/App/AppDelegate.swift';
let appDelegate = fs.readFileSync(appDelegatePath, 'utf8');
if (!appDelegate.includes('iosKeepAwake')) {
    appDelegate = `import WebKit\n${appDelegate}\n
class ViewController: CAPBridgeViewController, WKScriptMessageHandler {
    override func viewDidLoad() {
        super.viewDidLoad()
        webView?.configuration.userContentController.add(self, name: "iosKeepAwake")
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let keepOn = message.body as? Bool else { return }
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = keepOn
        }
    }
}
`;
    fs.writeFileSync(appDelegatePath, appDelegate);
}

const storyboardPath = 'ios/App/App/Base.lproj/Main.storyboard';
let storyboard = fs.readFileSync(storyboardPath, 'utf8');
if (storyboard.includes('customClass="CAPBridgeViewController"')) {
    storyboard = storyboard.replace('customClass="CAPBridgeViewController"', 'customClass="ViewController" customModule="App"');
    fs.writeFileSync(storyboardPath, storyboard);
}
