<script lang="ts">
	import { IdUtils } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { SANDBOX_CHANNEL, sandboxDocument } from '@lotexiu/atlas/apps/criador/sandbox-document';
	import type { TAppSource } from '@lotexiu/atlas/apps/criador/templates';
	import { deskTheme } from '@lotexiu/atlas/themes/engine';
	import type { TAppMessage } from './types';

	let {
		source,
		title,
		onMessage
	}: { source: TAppSource; title: string; onMessage?: (message: TAppMessage) => void } = $props();

	const variables = fromReactive(deskTheme.tokens);
	const scheme = fromReactive(deskTheme.mode);
	let frame: HTMLIFrameElement | null = $state(null);
	let left: string | null = $state(null);

	const html = $derived(source.html);
	const style = $derived(source.style);
	const script = $derived(source.script);
	const page = $derived.by(() => {
		const identity = IdUtils.short();
		return { identity, markup: sandboxDocument({ html, style, script }, identity) };
	});

	function paint() {
		frame?.contentWindow?.postMessage(
			{ channel: SANDBOX_CHANNEL, variables: variables.current, scheme: scheme.current },
			'*'
		);
	}

	$effect(() => {
		paint();
	});

	$effect(() => {
		const { identity } = page;
		function receive(event: MessageEvent) {
			if (event.data?.channel !== SANDBOX_CHANNEL) return;
			if (event.data.leaving !== undefined) {
				if (event.data.leaving === identity) left = identity;
				return;
			}
			if (event.source !== frame?.contentWindow) return;
			onMessage?.({ level: event.data.level, text: String(event.data.text) });
		}
		window.addEventListener('message', receive);
		return () => window.removeEventListener('message', receive);
	});
</script>

{#if left === page.identity}
	<p class="muted small" role="alert">O app tentou abrir outro endereço e foi interrompido.</p>
{:else}
	<iframe
		bind:this={frame}
		{title}
		sandbox="allow-scripts allow-forms"
		srcdoc={page.markup}
		onload={paint}
		style="width: 100%; height: 100%; border: 0; display: block"
	></iframe>
{/if}
