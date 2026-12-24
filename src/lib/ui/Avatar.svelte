<script lang="ts">
	import { account, avatarMarkup } from '@lotexiu/atlas/system/account';
	import { fromReactive } from '@lotexiu/svelte';

	const current = fromReactive(account);
</script>

<span class="avatar" aria-hidden="true">{@html avatarMarkup(current.current)}</span>
