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
		<view style="height: 24rpx;"></view>
		<button @tap="readUidTap">读取UID</button>
	</view>
</template>

<script>
	import { initNFC, closeNFC, startAutoRead, stopAutoRead, readNfcUid } from '@/uni_modules/nfc/js_sdk/nfc.js';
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
		},
		methods: {
			readUidTap() {
				uni.showLoading({
					title: "读取UID中，请勿移开卡片",
					mask: true
				});
				let that = this;
				readNfcUid((res) => {
					uni.hideLoading();
					if (res.successFlag) {
						that.uidValue = res.text;
						uni.showToast({
							title: "UID读取成功",
							icon: 'none'
						});
					} else {
						uni.showToast({
							title: res.text,
							icon: 'none'
						});
					}
				});
			}
		}
	}
</script>

<style>
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.logo {
		height: 200rpx;
		width: 200rpx;
		margin-top: 200rpx;
		margin-left: auto;
		margin-right: auto;
		margin-bottom: 50rpx;
	}

	.text-area {
		display: flex;
		justify-content: center;
	}

	.title {
		font-size: 36rpx;
		color: #8f8f94;
	}
</style>
