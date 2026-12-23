<script lang="ts">
	import { Select, signal, TextField } from '@lotexiu/typescript';
	import { APP_BY_ID, appList } from '@lotexiu/atlas/apps/registry';
	import { shortcutDialog } from '@lotexiu/atlas/core/shortcut-dialog';
	import { addShortcut } from '@lotexiu/atlas/core/shortcuts';
	import { deskArea } from '@lotexiu/atlas/core/viewport';
	import { fromReactive } from '@lotexiu/svelte';
	import Dialog from '$lib/ui/Dialog.svelte';
	import SelectView from '$lib/ui/Select.svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';

	const LINK_TARGET = 'link';

	function isWebAddress(text: string): boolean {
		try {
			return ['http:', 'https:'].includes(new URL(text).protocol);
		} catch {
			return false;
		}
	}

	const target = signal<string | undefined>(LINK_TARGET);
	const apps = fromReactive(appList);
	const select = $derived(new Select<unknown, string>({ items: [{ value: LINK_TARGET, label: 'Um endereço da web' }, ...apps.current.map((app) => ({ value: app.id, label: app.title }))], value: target }));
	const address = new TextField<unknown>({ validators: [(text) => (text === '' || isWebAddress(text) ? undefined : 'Use um endereço http ou https')] });
	const name = new TextField<unknown>({ maxLength: 28 });
	const chosen = fromReactive(target);
	const addressText = fromReactive(address.value);
	const nameText = fromReactive(name.value);
	const isLink = $derived(chosen.current === LINK_TARGET);
	const ready = $derived(isLink ? isWebAddress(addressText.current) : chosen.current !== undefined);

	function create() {
		const app = chosen.current === undefined ? undefined : APP_BY_ID.get(chosen.current);
		const label = nameText.current.trim();
		if (isLink) addShortcut({ url: addressText.current, label: label || new URL(addressText.current).hostname }, deskArea());
		else if (app !== undefined) addShortcut({ appId: app.id, label: label || app.title }, deskArea());
		shortcutDialog.hide();
	}
</script>

<Dialog control={shortcutDialog} title="Novo atalho" description="Aponte para um aplicativo da mesa ou para um endereço da web.">
	{#snippet actions()}
		<div class="grid" style="gap: 8px; width: 100%">
			<SelectView control={select} label="Destino do atalho" />
			{#if isLink}
				<TextFieldView control={address} label="Endereço" placeholder="https://…" />
			{/if}
			<TextFieldView control={name} label="Nome" placeholder="Nome (opcional)" />
			<div class="row" style="justify-content: flex-end">
				<button type="button" class="btn" onclick={() => shortcutDialog.hide()}>Cancelar</button>
				<button type="button" class="btn" data-kind="primary" disabled={!ready} onclick={create}>Criar</button>
			</div>
		</div>
	{/snippet}
</Dialog>
