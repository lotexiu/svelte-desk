<script lang="ts">
	import { PanZoom } from '@lotexiu/typescript';
	import { applyAsAvatar, applyAsWallpaper, downloadEntry, gallery, handleImageKey, removeImage, resumeImages, rotateImage, runSlideshow, showImage, slideshow, stepImage, viewed, viewedAddress, viewedLoading, viewedPosition, viewedRotation } from '@lotexiu/atlas/apps/imagens/state';
	import { isImage } from '@lotexiu/atlas/system/files/tree';
	import { fromReactive, panZoom, part } from '@lotexiu/svelte';
	import FileThumb from '$lib/ui/FileThumb.svelte';
	import Icon from '$lib/ui/Icon.svelte';

	resumeImages();

	const view = new PanZoom({ minimumScale: 0.05, maximumScale: 12 });
	const placement = fromReactive(view.value);
	const entry = fromReactive(viewed);
	const list = fromReactive(gallery);
	const position = fromReactive(viewedPosition);
	const address = fromReactive(viewedAddress);
	const loading = fromReactive(viewedLoading);
	const rotation = fromReactive(viewedRotation);
	const playing = fromReactive(slideshow);

	let stage: HTMLDivElement | null = $state(null);
	let image: HTMLImageElement | null = $state(null);

	const picture = $derived(entry.current !== undefined && isImage(entry.current));
	const playLabel = $derived(playing.current ? 'Parar apresentação' : 'Apresentação');

	$effect(() => runSlideshow());

	$effect(() => {
		if (stage === null) return;
		const observer = new ResizeObserver(fit);
		observer.observe(stage);
		return () => observer.disconnect();
	});

	function fit() {
		if (stage !== null && image !== null && image.naturalWidth > 0) view.fit({ width: image.naturalWidth, height: image.naturalHeight }, { width: stage.clientWidth, height: stage.clientHeight });
	}

	function zoom(factor: number) {
		if (stage !== null) view.zoomAt(factor, { x: stage.clientWidth / 2, y: stage.clientHeight / 2 });
	}

	function handleKey(event: KeyboardEvent) {
		handleImageKey(event, view);
		if (!event.defaultPrevented) view.keydown(event);
	}

	function withEntry(run: (identifier: string) => unknown) {
		if (entry.current !== undefined) run(entry.current.id);
	}
</script>

<div class="images">
	<div class="images-toolbar">
		<strong>{entry.current?.name ?? 'Imagens'}</strong>
		{#if list.current.length > 0}
			<span class="muted small">{position.current + 1} de {list.current.length}</span>
		{/if}
		<button type="button" class="btn" data-size="small" data-icon aria-label="Afastar" title="Afastar" disabled={!picture} onclick={() => zoom(1 / view.stepFactor)}><Icon name="Minus" /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label="Aproximar" title="Aproximar" disabled={!picture} onclick={() => zoom(view.stepFactor)}><Icon name="Plus" /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label="Ajustar à janela" title="Ajustar à janela" disabled={!picture} onclick={fit}><Icon name="Maximize" /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label="Girar para a esquerda" title="Girar para a esquerda" disabled={!picture} onclick={() => rotateImage(-1)}><Icon name="RotateCcw" /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label="Girar para a direita" title="Girar para a direita" disabled={!picture} onclick={() => rotateImage(1)}><Icon name="RotateCw" /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label={playLabel} title={playLabel} aria-pressed={playing.current} disabled={list.current.length < 2} onclick={() => slideshow.set(!playing.current)}><Icon name={playing.current ? 'Pause' : 'Play'} /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label="Usar como papel de parede" title="Usar como papel de parede" disabled={!picture} onclick={() => withEntry(applyAsWallpaper)}><Icon name="Image" /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label="Usar como foto de perfil" title="Usar como foto de perfil" disabled={!picture} onclick={() => withEntry(applyAsAvatar)}><Icon name="User" /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label="Baixar" title="Baixar" disabled={entry.current === undefined} onclick={() => withEntry(downloadEntry)}><Icon name="Download" /></button>
		<button type="button" class="btn" data-size="small" data-icon aria-label="Mover para a lixeira" title="Mover para a lixeira" disabled={entry.current === undefined} onclick={() => removeImage()}><Icon name="Trash2" /></button>
	</div>
	<div style="position: relative; display: grid; min-height: 0">
		<div bind:this={stage} data-window-keys class="images-stage" role="application" aria-label={entry.current?.name ?? 'Imagem'} ondblclick={fit} onkeydown={handleKey} {@attach panZoom(view)} {@attach part(view, 'root')}>
			{#if entry.current === undefined}
				<p class="empty">Nenhuma imagem por aqui. Tire uma foto na Câmera ou traga uma pelo app Arquivos.</p>
			{/if}
			{#if address.current !== undefined && entry.current !== undefined}
				{#if picture}
					<div class="images-moved" style:transform="translate({placement.current.x}px, {placement.current.y}px) scale({placement.current.scale})">
						<img bind:this={image} src={address.current} alt={entry.current.name} draggable="false" style:rotate="{rotation.current}deg" onload={fit} />
					</div>
				{:else if entry.current.type?.startsWith('video/')}
					<video src={address.current} controls><track kind="captions" /></video>
				{:else if entry.current.type?.startsWith('audio/')}
					<audio src={address.current} controls></audio>
				{/if}
			{/if}
			{#if loading.current}
				<span class="badge" role="status" style="position: absolute; left: 12px; bottom: 12px">Abrindo…</span>
			{/if}
		</div>
		{#if list.current.length > 1}
			<button type="button" class="btn images-step" data-side="left" data-icon aria-label="Anterior" onclick={() => stepImage(-1)}><Icon name="ChevronLeft" size={18} /></button>
			<button type="button" class="btn images-step" data-side="right" data-icon aria-label="Próxima" onclick={() => stepImage(1)}><Icon name="ChevronRight" size={18} /></button>
		{/if}
	</div>
	<div class="images-strip">
		{#each list.current as item (item.id)}
			<button type="button" title={item.name} aria-label={item.name} aria-current={item.id === entry.current?.id} onclick={() => showImage(item.id)}><FileThumb entry={item} iconSize={22} /></button>
		{/each}
	</div>
</div>
