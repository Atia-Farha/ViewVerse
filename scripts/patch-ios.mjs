import fs from 'node:fs';

const capacitorView = `import SwiftUI
import UIKit
import WebKit
import Capacitor

class KeepAwakeViewController: CAPBridgeViewController, WKScriptMessageHandler {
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

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        KeepAwakeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
`;

fs.writeFileSync('ios/App/App/CapacitorView.swift', capacitorView);
