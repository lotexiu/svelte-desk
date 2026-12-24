<script lang="ts">
	import { untrack } from 'svelte';
	import { TextField } from '@lotexiu/typescript';
	import { opensInside } from '@lotexiu/atlas/apps/navegador/address';
	import { fromReactive } from '@lotexiu/svelte';
	import { isYouTube, youTubePlayer } from '@lotexiu/atlas/apps/navegador/youtube';
	import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types';
	import Icon from '$lib/ui/Icon.svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';

	let { address, go }: TPageProps = $props();

	const parseUrl = (text: string) => (URL.canParse(text) ? new URL(text) : null);

	const link = new TextField<unknown>({});
	const typedLink = fromReactive(link.value);
	let opened = $state(untrack(() => opensInside(address)));

	const url = $derived(parseUrl(address));
	const player = $derived(url === null ? null : youTubePlayer(url));
	const youTube = $derived(url !== null && isYouTube(url));
	const needsVideo = $derived(youTube && player === null);
	const source = $derived(player ?? address);
	const sandbox = $derived(
		`allow-scripts allow-forms allow-popups allow-presentation${url?.origin === window.location.origin ? '' : ' allow-same-origin'}`
	);

	function submitLink(event: SubmitEvent) {
		event.preventDefault();
		if (typedLink.current.trim() !== '') go(typedLink.current.trim());
	}
</script>

{#snippet openOutside()}
	<a class="btn" href={address} target="_blank" rel="noopener noreferrer"
		><Icon name="ExternalLink" size={16} /> Abrir em outra aba</a
	>
{/snippet}

{#if opened && !needsVideo}
	<div class={player === null ? 'browser-site' : 'grid'}>
		<div class="row">
			{@render openOutside()}
			<button type="button" class="btn" onclick={() => (opened = false)}>Descarregar</button>
		</div>
		<iframe
			src={source}
			title={address}
			{sandbox}
			allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
			referrerpolicy="strict-origin-when-cross-origin"
			class="browser-frame"
			style:height={player === null ? undefined : 'auto'}
			style:aspect-ratio={player === null ? undefined : '16 / 9'}
		></iframe>
	</div>
{:else}
	<div class="grid">
		<div class="card">
			<h2>{youTube ? 'YouTube' : 'Site externo'}</h2>
			<p class="mono small" style="overflow-wrap: anywhere">{address}</p>
			{#if needsVideo}
				<p class="muted small">
					O YouTube não deixa a página inicial aparecer dentro de outro site. Cole o link de um
					vídeo ou de uma playlist para assistir aqui.
				</p>
				<form class="row" style="flex-wrap: nowrap" onsubmit={submitLink}>
					<TextFieldView control={link} label="Link do vídeo" placeholder="https://youtu.be/…" />
					<button type="submit" class="btn" data-kind="primary"
						><Icon name="Play" size={16} /> Assistir</button
					>
				</form>
			{:else}
				<p class="muted small">
					Carregar aqui dentro conecta o seu navegador ao site de verdade. Muitos sites se recusam a
					aparecer dentro de outros e ficam em branco.
				</p>
			{/if}
			<div class="row">
				{#if !needsVideo}
					<button type="button" class="btn" data-kind="primary" onclick={() => (opened = true)}>
						<Icon name="Play" size={16} />
						{player === null ? 'Tentar abrir aqui dentro' : 'Carregar o player'}
					</button>
				{/if}
				{@render openOutside()}
			</div>
		</div>
	</div>
{/if}
