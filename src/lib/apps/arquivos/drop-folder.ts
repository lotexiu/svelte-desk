import type { Attachment } from 'svelte/attachments';
import { allowDrop, dropInto } from '@lotexiu/atlas/apps/arquivos/state';

export function dropFolder(folder: string | undefined): Attachment<HTMLElement> {
	return (element) => {
		if (folder === undefined) return;
		const enter = (event: DragEvent) => {
			if (allowDrop(event)) element.dataset['over'] = '';
		};
		const leave = () => {
			delete element.dataset['over'];
		};
		const receive = (event: DragEvent) => {
			leave();
			dropInto(event, folder);
		};
		element.addEventListener('dragover', enter);
		element.addEventListener('dragleave', leave);
		element.addEventListener('drop', receive);
		return () => {
			leave();
			element.removeEventListener('dragover', enter);
			element.removeEventListener('dragleave', leave);
			element.removeEventListener('drop', receive);
		};
	};
}
