<script lang="ts">
	import { cep, detectPersonOrCompany, phone, UF_LIST } from '@lotexiu/br';
	import { IdUtils, Select, signal, TextField } from '@lotexiu/typescript';
	import { fromReactive } from '@lotexiu/svelte';
	import { notify } from '@lotexiu/atlas/core/notifications';
	import Icon from '$lib/ui/Icon.svelte';
	import SelectView from '$lib/ui/Select.svelte';
	import TextFieldView from '$lib/ui/TextField.svelte';

	const PRODUCTS = [
		{ id: 'mug', name: 'Caneca do signal', price: 39.9 },
		{ id: 'shirt', name: 'Camiseta headless', price: 79.5 },
		{ id: 'sticker', name: 'Cartela de adesivos', price: 12 }
	];
	const EXAMPLE = {
		name: 'Pessoa de Exemplo',
		document: '529.982.247-25',
		phone: '11900000000',
		postalCode: '01001000',
		state: 'SP'
	};
	const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

	const name = new TextField<unknown>({ required: true, maxLength: 60 });
	const identity = new TextField<unknown>({
		maxLength: 18,
		validators: [
			(text) =>
				text === '' || detectPersonOrCompany(text)?.isValid(text) === true
					? undefined
					: 'CPF ou CNPJ inválido'
		]
	});
	const telephone = new TextField<unknown>({
		mask: '(00) 00000-0000',
		validators: [
			(text) => (text === '' || phone.isValid(text) ? undefined : 'Telefone ou DDD inválido')
		]
	});
	const postalCode = new TextField<unknown>({
		mask: '00000-000',
		validators: [(text) => (text === '' || cep.isValid(text) ? undefined : 'CEP incompleto')]
	});
	const stateValue = signal<string | undefined>(undefined);
	const stateSelect = new Select<unknown, string>({
		items: UF_LIST.map((code) => ({ value: code, label: code })),
		value: stateValue
	});

	const nameText = fromReactive(name.value);
	const identityText = fromReactive(identity.value);
	const telephoneText = fromReactive(telephone.value);
	const postalCodeText = fromReactive(postalCode.value);
	const chosenState = fromReactive(stateValue);

	let cart = $state<Readonly<Record<string, number>>>({});
	let order = $state<string | null>(null);

	const total = $derived(
		PRODUCTS.reduce((sum, product) => sum + product.price * (cart[product.id] ?? 0), 0)
	);
	const ready = $derived(
		total > 0 &&
			nameText.current.trim() !== '' &&
			detectPersonOrCompany(identityText.current)?.isValid(identityText.current) === true &&
			phone.isValid(telephoneText.current) &&
			cep.isValid(postalCodeText.current) &&
			chosenState.current !== undefined
	);

	function change(id: string, amount: number) {
		order = null;
		cart = { ...cart, [id]: Math.max(0, (cart[id] ?? 0) + amount) };
	}

	function buy() {
		const id = IdUtils.short({ size: 8 });
		order = id;
		notify('Loja Fictícia', `Pedido de mentira ${id} confirmado.`);
	}

	function fill() {
		name.input(EXAMPLE.name);
		identity.input(EXAMPLE.document);
		telephone.input(EXAMPLE.phone);
		postalCode.input(EXAMPLE.postalCode);
		stateValue.set(EXAMPLE.state);
	}
</script>

<div class="grid">
	<h2>Loja Fictícia</h2>
	<p class="muted small">
		Nada é vendido, enviado ou guardado: é só a validação dos campos no seu navegador.
	</p>
	<div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr))">
		{#each PRODUCTS as product (product.id)}
			<div class="card">
				<strong>{product.name}</strong>
				<span class="muted small">{currency.format(product.price)}</span>
				<div class="row">
					<button
						type="button"
						class="btn"
						data-size="small"
						aria-label="Tirar {product.name}"
						disabled={(cart[product.id] ?? 0) === 0}
						onclick={() => change(product.id, -1)}><Icon name="Minus" size={14} /></button
					>
					<span class="mono">{cart[product.id] ?? 0}</span>
					<button
						type="button"
						class="btn"
						data-size="small"
						aria-label="Adicionar {product.name}"
						onclick={() => change(product.id, 1)}><Icon name="Plus" size={14} /></button
					>
				</div>
			</div>
		{/each}
	</div>
	<div class="card">
		<h3>Entrega · total {currency.format(total)}</h3>
		<TextFieldView control={name} label="Nome" placeholder="Nome" />
		<TextFieldView control={identity} label="CPF ou CNPJ" placeholder="CPF ou CNPJ" />
		<TextFieldView control={telephone} label="Telefone" placeholder="Telefone" />
		<TextFieldView control={postalCode} label="CEP" placeholder="CEP" />
		<SelectView control={stateSelect} label="UF" placeholder="UF" />
		<div class="row">
			<button type="button" class="btn" onclick={fill}>Dados de exemplo</button>
			<button type="button" class="btn" data-kind="primary" disabled={!ready} onclick={buy}
				>Fazer pedido</button
			>
		</div>
		{#if order !== null}
			<p role="status">Pedido de mentira <strong class="mono">{order}</strong> confirmado.</p>
		{/if}
	</div>
</div>
