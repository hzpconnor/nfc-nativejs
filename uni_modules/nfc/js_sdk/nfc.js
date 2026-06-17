let NfcAdapter;
let nfc;
let nfcCallback;

export function readNfcUid(callback) {
	if (uni.getSystemInfoSync().platform == 'android') {
		nfcCallback = callback;
		readUid();
	}
}

export function initNFC() {
	if (uni.getSystemInfoSync().platform == 'android') {
		init();
	}
}

export function closeNFC() {
	nfcCallback = null;
	if (uni.getSystemInfoSync().platform == 'android') {
		close();
	}
}

function init() {
	try {
		let main = plus.android.runtimeMainActivity();
		let Intent = plus.android.importClass('android.content.Intent');
		let PendingIntent = plus.android.importClass('android.app.PendingIntent');
		let IntentFilter = plus.android.importClass('android.content.IntentFilter');
		NfcAdapter = plus.android.importClass('android.nfc.NfcAdapter');
		nfc = NfcAdapter.getDefaultAdapter(main);
		if (nfc == null) {
			uni.showToast({ title: '设备不支持NFC！', icon: 'none' });
			return;
		}
		if (!nfc.isEnabled()) {
			uni.showToast({ title: '请在系统设置中先启用NFC功能！', icon: 'none' });
			return;
		}
		let intent = new Intent(main, main.getClass());
		intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
		let pendingIntent = PendingIntent.getActivity(main, 0, intent, 0);
		let ndef = new IntentFilter("android.nfc.action.TECH_DISCOVERED");
		let tag = new IntentFilter('android.nfc.action.TAG_DISCOVERED');
		ndef.addDataType("*/*");
		let intentFiltersArray = [ndef, tag];
		let techListsArray = [
			["android.nfc.tech.MifareClassic"],
			["android.nfc.tech.MifareUltralight"]
		];
		nfc.enableForegroundDispatch(main, pendingIntent, intentFiltersArray, techListsArray);
	} catch (e) {
		console.error(e);
	}
}

function readUid() {
	try {
		if (!NfcAdapter) {
			if (nfcCallback) {
				nfcCallback({ successFlag: false, text: "NFC未初始化" });
			}
			return;
		}
		let main = plus.android.runtimeMainActivity();
		let intent = main.getIntent();
		let action = intent.getAction();
		if ("android.nfc.action.TECH_DISCOVERED" == action ||
			"android.nfc.action.TAG_DISCOVERED" == action) {
			let tag = intent.getParcelableExtra(NfcAdapter.EXTRA_TAG);
			if (tag) {
				let uid = plus.android.invoke(tag, "getId");
				let uidHex = byteArrayToHexString(uid);
				if (nfcCallback) {
					nfcCallback({ successFlag: true, text: uidHex });
				}
			} else {
				if (nfcCallback) {
					nfcCallback({ successFlag: false, text: "未检测到卡片" });
				}
			}
		} else {
			if (nfcCallback) {
				nfcCallback({ successFlag: false, text: "请将卡片贴近手机后再点击" });
			}
		}
	} catch (e) {
		console.error("readUid error: " + e);
		if (nfcCallback) {
			nfcCallback({ successFlag: false, text: "读取UID失败" });
		}
	}
}

function close() {
	if (nfc) {
		let main = plus.android.runtimeMainActivity();
		nfc.disableForegroundDispatch(main);
	}
}

function byteArrayToHexString(data) {
	let i, inn;
	let hex = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'];
	let out = '';
	for (let j = 0; j < data.length; ++j) {
		inn = data[j] & 0xff;
		i = (inn >>> 4) & 0x0f;
		out += hex[i];
		i = inn & 0x0f;
		out += hex[i];
	}
	return out;
}
