<script lang="ts">
	import { IdUtils, Select, Tabs, TextField, writable } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { highlight } from '@lotexiu/atlas/apps/criador/highlight';
	import { draft, userApps } from '@lotexiu/atlas/apps/criador/store';
	import { TEMPLATES } from '@lotexiu/atlas/apps/criador/templates';
	import type { TAppSource } from '@lotexiu/atlas/apps/criador/templates';
	import { APP_BY_ID } from '@lotexiu/atlas/apps/registry';
	import { openApp } from '@lotexiu/atlas/core/desk';
	import { addShortcut } from '@lotexiu/atlas/core/shortcuts';
	import { deskArea } from '@lotexiu/atlas/core/viewport';
	import Icon from '$lib/ui/Icon.svelte';
	import SelectView from '$lib/ui/Select.svelte';
	import TabsView from '$lib/ui/Tabs.svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';
	import AppSandbox from './AppSandbox.svelte';
	import CodeEditor from './CodeEditor.svelte';
	import type { TAppMessage } from './types';
	import { removeUserApp, saveUserApp } from '@lotexiu/atlas/apps/criador/user-apps';

	type TField = keyof TAppSource;

	const LANGUAGES: readonly { readonly value: TField; readonly label: string }[] = [
		{ value: 'script', label: 'JavaScript' },
		{ value: 'html', label: 'HTML' },
		{ value: 'style', label: 'CSS' }
	];
	const KEPT_MESSAGES = 50;

	const changeDraft = (field: TField | 'name', value: string) =>
		draft.set({ ...draft(), [field]: value });

	const current = fromReactive(draft);
	const saved = fromReactive(userApps);
	let running = $state<{ readonly run: number; readonly source: TAppSource | null }>({
		run: 0,
		source: null
	});
	let messages = $state<readonly TAppMessage[]>([]);

	const name = new TextField<unknown>({
		maxLength: 28,
		value: writable(
			() => draft().name,
			(value) => changeDraft('name', value)
		)
	});
	const tabs = new Tabs<{ value: string; label: string }, string>({ items: LANGUAGES });
	const template = new Select<unknown, string>({
		items: Object.entries(TEMPLATES).map(([value, entry]) => ({ value, label: entry.label })),
		value: writable<string | undefined>(
			() => undefined,
			(chosen) => {
				if (chosen === undefined) return;
				draft.set({ id: null, name: TEMPLATES[chosen].label, ...TEMPLATES[chosen].source });
				run(TEMPLATES[chosen].source);
			}
		)
	});

	const script = $derived(highlight(current.current.script));

	function collect(message: TAppMessage) {
		messages = [...messages.slice(1 - KEPT_MESSAGES), message];
	}

	function run(source: TAppSource) {
		messages = [];
		running = { run: running.run + 1, source };
	}

	function stop() {
		messages = [];
		running = { run: running.run + 1, source: null };
	}

	function save() {
		const id = current.current.id ?? `meu-${IdUtils.short({ size: 6 })}`;
		const app = {
			id,
			name: current.current.name.trim() || 'Meu app',
			html: current.current.html,
			style: current.current.style,
			script: current.current.script
		};
		saveUserApp(app);
		draft.set(app);
		return id;
	}

	function pin() {
		const id = save();
		addShortcut({ appId: id, label: APP_BY_ID.get(id)!.title }, deskArea());
	}

	function edit(app: (typeof saved.current)[number]) {
		draft.set(app);
		stop();
	}

	function remove(id: string) {
		removeUserApp(id);
		if (current.current.id === id) draft.set({ ...current.current, id: null });
	}

	const messageColor = (level: TAppMessage['level']) =>
		level === 'error' ? 'var(--danger)' : level === 'warn' ? 'var(--warning)' : undefined;
</script>

<div class="creator">
<div class="creator-layout">
	<div class="row">
		<div style="width: 220px">
			<TextFieldView control={name} label="Nome do app" placeholder="Nome do app" />
		</div>
		<div style="width: 210px">
			<SelectView control={template} label="Modelo" placeholder="Usar um modelo…" />
		</div>
		<button type="button" class="btn" data-kind="primary" onclick={() => run(current.current)}
			><Icon name="Play" size={16} /> Executar</button
		>
		<button type="button" class="btn" onclick={save}><Icon name="Save" size={16} /> Salvar</button>
		<button type="button" class="btn" onclick={pin}
			><Icon name="Pin" size={16} /> Criar atalho</button
		>
	</div>
	<div class="creator-workspace">
		<div class="card creator-editor">
			<TabsView control={tabs} label="Arquivos do app">
				{#snippet children(selected)}
					{@const field = selected as TField}
					<CodeEditor
						label="Código {selected}"
						value={current.current[field]}
						segments={field === 'script' ? script.segments : undefined}
						onchange={(value) => changeDraft(field, value)}
					/>
				{/snippet}
			</TabsView>
			<p class="small muted" role="status">
				{script.openLine === null
					? 'Sem blocos abertos no JavaScript.'
					: `JavaScript: há um bloco aberto e não fechado (linha ${script.openLine}).`}
			</p>
		</div>
		<div class="card creator-run">
			<div class="creator-preview">
				{#if running.source === null}
					<p class="muted small">O código não roda sozinho. Clique em Executar para ver o app.</p>
				{:else}
					{#key running.run}
						<AppSandbox source={running.source} title="Pré-visualização" onMessage={collect} />
					{/key}
				{/if}
			</div>
			<span class="small muted">Console</span>
			<div class="code creator-console">
				{#if messages.length === 0}
					<span class="muted">console.log aparece aqui</span>
				{:else}
					{#each messages as message, index (index)}
						<div style:color={messageColor(message.level)}>{message.text}</div>
					{/each}
				{/if}
			</div>
		</div>
	</div>
	{#if saved.current.length > 0}
		<div class="card creator-saved">
			<h3>Meus apps</h3>
			{#each saved.current as app (app.id)}
				<div class="row">
					<Icon name="AppWindow" size={16} />
					<span class="grow">{app.name}</span>
					<button
						type="button"
						class="btn"
						data-size="small"
						onclick={() => openApp(APP_BY_ID.get(app.id)!)}
						><Icon name="Play" size={14} /> Abrir</button
					>
					<button type="button" class="btn" data-size="small" onclick={() => edit(app)}
						><Icon name="Pencil" size={14} /> Editar</button
					>
					<button
						type="button"
						class="btn"
						data-size="small"
						aria-label="Excluir {app.name}"
						onclick={() => remove(app.id)}><Icon name="Trash2" size={14} /></button
					>
				</div>
			{/each}
		</div>
	{/if}
</div>
</div>
