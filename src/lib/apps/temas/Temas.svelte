<script lang="ts">
	import { Slider, Switch, writable } from '@lotexiu/typescript';
	import type { ThemeStyle } from '@lotexiu/typescript';
	import { APP_BY_ID } from '@lotexiu/atlas/apps/registry';
	import { openApp } from '@lotexiu/atlas/core/desk';
	import { deskTheme, selectStyle, setMode, styleInfos } from '@lotexiu/atlas/themes/engine';
	import { DESK_STYLES } from '@lotexiu/atlas/themes/styles/definitions';
	import { fromReactive } from '@lotexiu/svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';
	import AccentPicker from './AccentPicker.svelte';
	import AdjustmentsForm from './AdjustmentsForm.svelte';
	import BackdropCard from '../configuracoes/BackdropCard.svelte';
	import EffectPicker from './EffectPicker.svelte';
	import StylePreview from './StylePreview.svelte';
	import { INITIAL_PREVIEW_COUNT, PREVIEW_HEIGHT } from '@lotexiu/atlas/apps/temas/preview';
	import { createProgressiveCount } from '@lotexiu/atlas/ui/progressive-count';

	const styleFor = (identifier: string) => (DESK_STYLES.find((entry) => entry.style.name === identifier) ?? DESK_STYLES[0]).style as ThemeStyle;

	const previews = createProgressiveCount(styleInfos.length, INITIAL_PREVIEW_COUNT);
	const mountedPreviews = fromReactive(previews.count);
	$effect(() => previews.start());

	const style = fromReactive(deskTheme.style);
	const checks = fromReactive(deskTheme.checks);
	const darkMode = new Switch({ value: writable(() => deskTheme.mode() === 'dark', (dark) => setMode(dark ? 'dark' : 'light')) });
	const contrast = new Slider({ min: -1, max: 1, step: 0.25, value: deskTheme.contrast, format: (value) => value.toFixed(2) });
	const summary = $derived.by(() => {
		const failing = checks.current.filter((check) => !check.passed);
		return failing.length === 0 ? 'Todos os pares de cores atingem o contraste pedido pelo estilo.' : `${failing.length} par(es) abaixo do contraste pedido.`;
	});

	function openWallpaper() {
		const wallpaper = APP_BY_ID.get('papel-de-parede');
		if (wallpaper !== undefined) openApp(wallpaper);
	}
</script>

<div class="page">
	<div><h1>Temas</h1><p class="muted">Cada estilo é um <span class="mono">ThemeStyle</span>: paletas, papéis de cor com contraste exigido, ajustes e tokens. A lib gera as variáveis CSS; o resto é CSS comum.</p></div>
	<div class="grid" style="grid-template-columns: repeat(auto-fill, minmax(230px, 1fr))">
		{#each styleInfos as info, position (info.id)}
			<article class="card" style:border-color={info.id === style.current.name ? 'var(--accent)' : undefined}>
				{#if position < mountedPreviews.current}<StylePreview themeStyle={styleFor(info.id)} />{:else}<div style:height="{PREVIEW_HEIGHT}px" aria-hidden="true"></div>{/if}
				<div class="row"><h2 class="grow">{info.label}</h2>{#if info.id === style.current.name}<span class="badge" data-tone="success">em uso</span>{/if}</div>
				<p class="muted small">{info.description}</p>
				<p class="small"><span class="muted">Inspiração:</span> {info.inspiration}</p>
				<button class="btn" data-size="small" data-kind={info.id === style.current.name ? undefined : 'primary'} disabled={info.id === style.current.name} onclick={() => selectStyle(info.id)}>Usar</button>
			</article>
		{/each}
	</div>
	<div class="card">
		<h3>Cor e modo</h3>
		<div class="row"><span class="small" style="width: 140px">Modo escuro</span><SwitchView control={darkMode} label="Modo escuro" /></div>
		<div class="row"><span class="small" style="width: 140px">Contraste</span><div class="grow"><SliderView control={contrast} label="Contraste" /></div></div>
		<div class="row">
			<span class="small" style="width: 140px">Cor de destaque</span>
			<AccentPicker />
		</div>
		<div class="row">
			<span class="small" style="width: 140px">A partir de uma imagem</span>
			<button class="btn" data-size="small" onclick={openWallpaper}>Abrir o papel de parede</button>
		</div>
	</div>
	<BackdropCard />
	<div class="card">
		<h3>Efeito do mouse (física)</h3>
		<EffectPicker />
	</div>
	<AdjustmentsForm themeStyle={style.current} />
	<div class="card">
		<h3>Verificação de contraste (Theme.checks)</h3>
		<div class="row" style="gap: 6px">
			{#each checks.current as check (check.role)}
				<span class="badge" data-tone={check.passed ? 'success' : 'danger'}>{check.role} {check.passed ? '✓' : '✗'}</span>
			{/each}
		</div>
		<p class="small muted">{summary}</p>
	</div>
</div>
