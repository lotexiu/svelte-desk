<script lang="ts">
	import { Theme } from '@lotexiu/typescript';
	import type { ThemeStyle } from '@lotexiu/typescript';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import { PREVIEW_HEIGHT } from '@lotexiu/atlas/apps/temas/preview';

	let { themeStyle }: { themeStyle: ThemeStyle } = $props();

	const mode = fromReactive(deskTheme.mode);
	const tokens = $derived(new Theme<ThemeStyle>({ style: themeStyle, mode: mode.current }).tokens() as Record<string, string>);
	const containerStyle = $derived.by(() => {
		const variables = Object.entries(tokens).map(([name, value]) => `--${name}: ${value}`).join('; ');
		return `${variables}; position: relative; height: ${PREVIEW_HEIGHT}px; overflow: hidden; background: ${tokens['bg']}; border-radius: var(--radius); font-family: ${tokens['font']}; pointer-events: none`;
	});
</script>

<div data-style={themeStyle.name} data-mode={mode.current} data-animated="false" style={containerStyle}>
	<div class="window" style="left: 14px; top: 14px; right: 14px; bottom: 14px; animation: none" style:font-family={tokens['font']} data-active="">
		<div class="titlebar" style="cursor: default"><span class="window-title"><Icon name="Folder" size={14} /> Janela</span></div>
		<div class="window-body" style="padding: 8px; display: flex; gap: 6px; align-items: center">
			<span class="btn" data-kind="primary" data-size="small"><Icon name="Sparkles" size={12} /> Ação</span>
			<span class="btn" data-size="small">Outra</span>
			<span class="badge">badge</span>
		</div>
	</div>
</div>
