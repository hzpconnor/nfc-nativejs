<template>
	<view style="padding: 0 24rpx;">
		<view style="text-align: center; padding: 40rpx 0;">
			<text style="font-size: 32rpx; color: #333;">NFC卡片UID检测</text>
		</view>
		<view style="text-align: center; padding-bottom: 20rpx;">
			<text style="font-size: 24rpx; color: #999;">将NFC卡片贴近手机即可自动读取</text>
		</view>
		<view style="padding: 6rpx 24rpx;">
			<textarea v-model="uidValue" placeholder="卡片UID"></textarea>
		</view>
	</view>
</template>

<script>
	import { initNFC, closeNFC, startAutoRead } from '@/uni_modules/nfc/js_sdk/nfc.js';
	export default {
		data() {
			return {
				uidValue: ""
			}
		},
		onShow() {
			initNFC();
			let that = this;
			startAutoRead(function (res) {
				if (res.successFlag) {
					that.uidValue = res.text;
				}
			});
		},
		onHide() {
			closeNFC();
		}
	}
</script>

<style>
</style>
