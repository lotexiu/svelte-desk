<script lang="ts">
	import { Theme } from '@lotexiu/typescript';
	import type { ThemeStyle } from '@lotexiu/typescript';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import { fromReactive } from '@lotexiu/svelte';
	import type { TStyleInfo } from '@lotexiu/atlas/themes/types';
	import Icon from '$lib/ui/Icon.svelte';
	import { PREVIEW_HEIGHT, mountPreview } from '@lotexiu/atlas/apps/temas/preview';

	let { themeStyle }: { themeStyle: ThemeStyle } = $props();

	const mode = fromReactive(deskTheme.mode);
	let host: HTMLElement | null = $state(null);
	$effect(() => (host === null ? undefined : mountPreview(host, themeStyle.components as TStyleInfo, mode.current)));
	const tokens = $derived(new Theme<ThemeStyle>({ style: themeStyle, mode: mode.current }).tokens() as Record<string, string>);
	const containerStyle = $derived.by(() => {
		const variables = Object.entries(tokens).map(([name, value]) => `--${name}: ${value}`).join('; ');
		return `${variables}; height: ${PREVIEW_HEIGHT}px; background: ${tokens['bg']}; border-radius: var(--radius); font-family: ${tokens['font']}`;
	});
</script>

<div bind:this={host} class="style-preview" data-style={themeStyle.name} data-mode={mode.current} data-animated="false" style={containerStyle}>
	<div class="preview-backdrop"></div>
	<div class="window" style="left: 18px; top: 22px; right: 18px; bottom: 20px" style:font-family={tokens['font']} data-active="">
		<div class="preview-frame" style="display: contents"></div>
		<div class="titlebar" style="cursor: default"><span class="window-title"><Icon name="Folder" size={14} /> Janela</span></div>
		<div class="window-body" style="padding: 8px; display: flex; gap: 6px; align-items: center">
			<span class="btn" data-kind="primary" data-size="small"><Icon name="Sparkles" size={12} /> Ação</span>
			<span class="btn" data-size="small">Outra</span>
			<span class="badge">badge</span>
		</div>
	</div>
</div>
