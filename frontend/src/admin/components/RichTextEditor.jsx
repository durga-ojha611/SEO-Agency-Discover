import { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import LinkExt from '@tiptap/extension-link';
import ImageExt from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Quote,
  Link2,
  Image as ImageIcon,
  Undo,
  Redo,
} from 'lucide-react';

export function RichTextEditor({ value = '', onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      LinkExt.configure({ openOnClick: false }),
      ImageExt,
      Placeholder.configure({ placeholder: 'Write your SEO article here...' }),
    ],
    content: value,
    onUpdate: ({ editor: ed }) => {
      onChange?.(ed.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  if (!editor) return null;

  const btn = (active) =>
    `rounded p-1.5 transition ${
      active ? 'bg-[#062450] text-white' : 'text-[#334155] hover:bg-[#E2E8F0]'
    }`;

  const addLink = () => {
    const url = window.prompt('Enter URL (https://...)');
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  const addImage = () => {
    const url = window.prompt('Enter image URL (/images/... or https://...)');
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  return (
    <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-[#E2E8F0] bg-[#F4F7FB] p-2">
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={btn(editor.isActive('heading', { level: 2 }))} title="Heading 2">
          <Heading2 className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={btn(editor.isActive('heading', { level: 3 }))} title="Heading 3">
          <Heading3 className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={btn(editor.isActive('bold'))} title="Bold">
          <Bold className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={btn(editor.isActive('italic'))} title="Italic">
          <Italic className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={btn(editor.isActive('bulletList'))} title="Bullet List">
          <List className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={btn(editor.isActive('orderedList'))} title="Ordered List">
          <ListOrdered className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={btn(editor.isActive('blockquote'))} title="Quote">
          <Quote className="h-4 w-4" />
        </button>
        <button type="button" onClick={addLink} className={btn(editor.isActive('link'))} title="Insert Link">
          <Link2 className="h-4 w-4" />
        </button>
        <button type="button" onClick={addImage} className={btn(false)} title="Insert Image">
          <ImageIcon className="h-4 w-4" />
        </button>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => editor.chain().focus().undo().run()} className={btn(false)} title="Undo">
            <Undo className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => editor.chain().focus().redo().run()} className={btn(false)} title="Redo">
            <Redo className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="article-prose max-h-[420px] overflow-y-auto p-4 text-sm">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
