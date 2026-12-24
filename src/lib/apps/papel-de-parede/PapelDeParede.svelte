<script lang="ts">
	import { RadioGroup, Slider, Switch } from '@lotexiu/typescript';
	import { applySuggestedAccent, chooseWallpaperFile, clearWallpaper, suggestedAccent, suggestedMode, wallpaper, wallpaperAnalyzing, wallpaperBlur, wallpaperColors, wallpaperDim, wallpaperEnabled, wallpaperFit, wallpaperFollowing, wallpaperProblem } from '@lotexiu/atlas/core/wallpaper';
	import { chooseAccent, deskTheme, setMode } from '@lotexiu/atlas/themes/engine';
	import { fromReactive } from '@lotexiu/svelte';
	import Icon from '$lib/ui/Icon.svelte';
	import PageHeader from '$lib/ui/PageHeader.svelte';
	import RadioGroupView from '$lib/ui/RadioGroup.svelte';
	import SliderView from '$lib/ui/Slider.svelte';
	import SwitchView from '$lib/ui/Switch.svelte';
	import BackdropCard from '../configuracoes/BackdropCard.svelte';
	import ColorSwatches from './ColorSwatches.svelte';

	const FIT_LABELS: Readonly<Record<string, string>> = { cover: 'Preencher', contain: 'Mostrar inteiro' };
	const MODE_LABELS = { light: 'claro', dark: 'escuro' } as const;
	const CODE = `const pixels = ImageUtils.readPixels(imagem)\nconst cores = ColorExtractionUtils.extract(pixels.data, { count: 7 })\nconst destaque = ColorExtractionUtils.pickAccent(cores)\ndeskTheme.palettes.set(fabrica.build({ accent: destaque.hex }))`;

	const current = fromReactive(wallpaper);
	const colors = fromReactive(wallpaperColors);
	const analyzing = fromReactive(wallpaperAnalyzing);
	const problem = fromReactive(wallpaperProblem);
	const mode = fromReactive(deskTheme.mode);
	let dragging = $state(false);
	let fileInput: HTMLInputElement | null = $state(null);
	const enabled = new Switch({ value: wallpaperEnabled });
	const following = new Switch({ value: wallpaperFollowing });
	const dim = new Slider({ min: 0, max: 0.8, step: 0.05, value: wallpaperDim, format: (value) => `${Math.round(value * 100)}%` });
	const blur = new Slider({ min: 0, max: 24, step: 1, value: wallpaperBlur, format: (value) => `${value}px` });
	const fit = new RadioGroup<string, string>({ items: ['cover', 'contain'], label: (key) => FIT_LABELS[key], value: wallpaperFit });

	const accent = $derived(suggestedAccent(colors.current));
	const recommendedMode = $derived(suggestedMode(colors.current));
	const mediaStyle = 'width: 100%; height: 150px; object-fit: cover; border-radius: var(--radius); display: block';

	function receive(file: File | undefined) {
		if (file !== undefined) void chooseWallpaperFile(file);
	}
</script>

<div class="page">
	<PageHeader title="Papel de parede" summary="Escolha uma imagem ou um vídeo. ColorExtractionUtils acha as cores principais e o Theme refaz a paleta do estilo atual a partir delas; o arquivo fica só no seu navegador." />
	<div
		class="card"
		role="presentation"
		style:border-color={dragging ? 'var(--accent)' : undefined}
		ondragover={(event) => {
			event.preventDefault();
			dragging = true;
		}}
		ondragleave={() => (dragging = false)}
		ondrop={(event) => {
			event.preventDefault();
			dragging = false;
			receive(event.dataTransfer?.files[0]);
		}}
	>
		{#if current.current === undefined}
			<div class="muted small" style="display: grid; place-items: center; height: 150px; border: var(--border-width) dashed var(--outline); border-radius: var(--radius)">Nenhum arquivo escolhido: a mesa usa o fundo do estilo.</div>
		{:else if current.current.kind === 'video'}
			<video src={current.current.url} muted loop playsinline autoplay style={mediaStyle}></video>
		{:else}
			<img src={current.current.url} alt={current.current.name} style={mediaStyle} />
		{/if}
		<div class="row">
			<input
				bind:this={fileInput}
				type="file"
				accept="image/*,video/*"
				hidden
				onchange={(event) => {
					receive(event.currentTarget.files?.[0]);
					event.currentTarget.value = '';
				}}
			/>
			<button class="btn" data-kind="primary" onclick={() => fileInput?.click()}><Icon name="ImagePlus" size={16} /> Escolher imagem ou vídeo</button>
			<button class="btn" disabled={current.current === undefined} onclick={clearWallpaper}><Icon name="Trash2" size={16} /> Remover</button>
			<span class="small muted grow">{current.current === undefined ? 'Ou arraste um arquivo para cá.' : current.current.name}</span>
		</div>
		{#if problem.current !== undefined}
			<p class="small" style="color: var(--danger)">{problem.current}</p>
		{/if}
	</div>
	<div class="card">
		<h3>Aparência do fundo</h3>
		<div class="row"><span class="small" style="width: 160px">Usar como fundo</span><SwitchView control={enabled} label="Usar como fundo" /></div>
		<div class="row"><span class="small" style="width: 160px">Escurecer</span><div class="grow"><SliderView control={dim} label="Escurecer" /></div></div>
		<div class="row"><span class="small" style="width: 160px">Desfoque</span><div class="grow"><SliderView control={blur} label="Desfoque" /></div></div>
		<div class="row"><span class="small" style="width: 160px">Ajuste</span><RadioGroupView control={fit} label="Ajuste" /></div>
	</div>
	<BackdropCard />
	<div class="card">
		<h3>Cores do arquivo</h3>
		{#if analyzing.current}
			<p class="muted small">Lendo as cores…</p>
		{:else}
			<ColorSwatches colors={colors.current} onchoose={chooseAccent} />
		{/if}
		<div class="row"><span class="small" style="width: 160px">Seguir o papel de parede</span><SwitchView control={following} label="Seguir o papel de parede" /><span class="small muted">troca a cor de destaque sempre que o arquivo mudar</span></div>
		<div class="row">
			<button class="btn" disabled={accent === undefined} onclick={applySuggestedAccent}><Icon name="Wand2" size={16} /> Usar a cor sugerida {#if accent !== undefined}<span class="badge mono">{accent.hex}</span>{/if}</button>
			{#if recommendedMode !== undefined}
				<button class="btn" disabled={recommendedMode === mode.current} onclick={() => setMode(recommendedMode)}>Modo {MODE_LABELS[recommendedMode]} combina mais{recommendedMode === mode.current ? ' (já em uso)' : ''}</button>
			{/if}
		</div>
	</div>
	<pre class="code">{CODE}</pre>
</div>
