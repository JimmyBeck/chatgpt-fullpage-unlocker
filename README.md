# ChatGPT Full-Page Unlocker for SingleFile

ChatGPT 网页端把多轮对话关在局部滚动容器里，直接用 SingleFile 保存经常只截到首屏，气泡文字也容易溢出边界。这个油猴脚本可以一键展开主对话区（包括 Canvas 或 Deep Research 双栏）并把吸底输入框归位，方便你把完整对话和生成式界面卡片存成单个离线 `.html` 文件。

## 使用步骤

1. 在浏览器中安装 [Tampermonkey](https://www.tampermonkey.net/) 和 [SingleFile](https://github.com/gildas-lormeau/SingleFile) 扩展，并在 SingleFile 设置里取消勾选「移除隐藏元素 (Remove hidden elements)」和「移除未使用的样式 (Remove unused styles)」。
2. 安装本仓库的 [chatgpt-fullpage-unlocker.user.js](./chatgpt-fullpage-unlocker.user.js) 后打开需要存档的 ChatGPT 对话，手动从顶部滚动到底部，确保所有轮次和界面卡片完成加载。
3. 点击页面右下角的「🔓 展开全页」按钮（页面展开后按钮会自动消失），随后点击浏览器工具栏的 SingleFile 图标导出完整页面。

## 其他说明

- 切会话自动复原：在左侧边栏切换到其他对话时，脚本会自动恢复页面原始滚动状态并重新显示右下角按钮，不用手动刷新。
- 问题反馈：[GitHub Issues](https://github.com/JimmyBeck/chatgpt-fullpage-unlocker/issues)
- 开源协议：[MIT](./LICENSE)
