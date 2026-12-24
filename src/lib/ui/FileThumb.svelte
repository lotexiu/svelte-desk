<script lang="ts">
	import { mountThumbnail } from '@lotexiu/atlas/system/files/thumbnails';
	import type { TEntry } from '@lotexiu/atlas/system/files/types';

	let { entry, iconSize = 46 }: { entry: TEntry; iconSize?: number } = $props();
</script>

<span class="files-thumb" {@attach (element) => mountThumbnail(element, entry, iconSize)}></span>
