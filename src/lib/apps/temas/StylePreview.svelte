<script lang="ts">
	import type { ThemeStyle } from '@lotexiu/typescript';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import { fromReactive } from '@lotexiu/svelte';
	import { PREVIEW_HEIGHT, mountPreview } from '@lotexiu/atlas/apps/temas/preview';

	let { themeStyle }: { themeStyle: ThemeStyle } = $props();

	const mode = fromReactive(deskTheme.mode);
</script>

<div aria-hidden="true" style:height="{PREVIEW_HEIGHT}px" {@attach (host) => mountPreview(host, themeStyle, mode.current)}></div>
