let NfcAdapter;
let nfc;
let nfcCallback;
let lastUid;
let readerModeEnabled;

export function readNfcUid(callback) {
	if (uni.getSystemInfoSync().platform == 'android') {
		nfcCallback = callback;
		lastUid = null;
	}
}

export function initNFC() {
	if (uni.getSystemInfoSync().platform == 'android') {
		init();
	}
}

export function closeNFC() {
	nfcCallback = null;
	lastUid = null;
	if (uni.getSystemInfoSync().platform == 'android') {
		close();
	}
}

export function startAutoRead(callback) {
	if (uni.getSystemInfoSync().platform == 'android') {
		nfcCallback = callback;
		lastUid = null;
	}
}

export function stopAutoRead() {
	nfcCallback = null;
	lastUid = null;
}

function init() {
	try {
		let main = plus.android.runtimeMainActivity();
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
		try {
			let flags = 1 | 2 | 4 | 8 | 0x80 | 0x100;
			let readerCallback = plus.android.implements('android.nfc.NfcAdapter$ReaderCallback', {
				onTagDiscovered: function(tag) {
					if (!nfcCallback) return;
					try {
						let uid = plus.android.invoke(tag, "getId");
						let uidHex = byteArrayToHexString(uid);
						if (uidHex !== lastUid) {
							lastUid = uidHex;
							nfcCallback({ successFlag: true, text: uidHex });
						}
					} catch (er) {
						console.error("onTagDiscovered error: " + er);
					}
				}
			});
			nfc.enableReaderMode(main, readerCallback, flags, null);
			readerModeEnabled = true;
		} catch (e2) {
			console.error("enableReaderMode failed", e2);
		}
	} catch (e) {
		console.error(e);
	}
}

function close() {
	if (nfc && readerModeEnabled) {
		let main = plus.android.runtimeMainActivity();
		try {
			nfc.disableReaderMode(main);
		} catch (e) {
			console.error(e);
		}
		readerModeEnabled = false;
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
