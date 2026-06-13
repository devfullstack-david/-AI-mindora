<template>
  <div class="rich-editor">
    <!-- Toolbar -->
    <div v-if="editor" class="rich-editor__toolbar">
      <div class="rich-editor__toolbar-group">
        <v-btn
          :class="{ 'is-active': editor.isActive('bold') }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Negrito"
          @click="editor.chain().focus().toggleBold().run()"
        >
          <v-icon size="18">mdi-format-bold</v-icon>
        </v-btn>
        <v-btn
          :class="{ 'is-active': editor.isActive('italic') }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Itálico"
          @click="editor.chain().focus().toggleItalic().run()"
        >
          <v-icon size="18">mdi-format-italic</v-icon>
        </v-btn>
        <v-btn
          :class="{ 'is-active': editor.isActive('underline') }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Sublinhado"
          @click="editor.chain().focus().toggleUnderline().run()"
        >
          <v-icon size="18">mdi-format-underline</v-icon>
        </v-btn>
        <v-btn
          :class="{ 'is-active': editor.isActive('strike') }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Tachado"
          @click="editor.chain().focus().toggleStrike().run()"
        >
          <v-icon size="18">mdi-format-strikethrough</v-icon>
        </v-btn>
      </div>

      <div class="rich-editor__toolbar-divider" />

      <div class="rich-editor__toolbar-group">
        <v-btn
          :class="{ 'is-active': editor.isActive('heading', { level: 2 }) }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Título"
          @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
        >
          <v-icon size="18">mdi-format-header-2</v-icon>
        </v-btn>
        <v-btn
          :class="{ 'is-active': editor.isActive('heading', { level: 3 }) }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Subtítulo"
          @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
        >
          <v-icon size="18">mdi-format-header-3</v-icon>
        </v-btn>
        <v-btn
          :class="{ 'is-active': editor.isActive('bulletList') }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Lista com marcadores"
          @click="editor.chain().focus().toggleBulletList().run()"
        >
          <v-icon size="18">mdi-format-list-bulleted</v-icon>
        </v-btn>
        <v-btn
          :class="{ 'is-active': editor.isActive('orderedList') }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Lista numerada"
          @click="editor.chain().focus().toggleOrderedList().run()"
        >
          <v-icon size="18">mdi-format-list-numbered</v-icon>
        </v-btn>
        <v-btn
          :class="{ 'is-active': editor.isActive('blockquote') }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Citação"
          @click="editor.chain().focus().toggleBlockquote().run()"
        >
          <v-icon size="18">mdi-format-quote-open</v-icon>
        </v-btn>
      </div>

      <div class="rich-editor__toolbar-divider" />

      <div class="rich-editor__toolbar-group">
        <!-- Text align -->
        <v-btn
          :class="{ 'is-active': editor.isActive({ textAlign: 'left' }) }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Alinhar à esquerda"
          @click="editor.chain().focus().setTextAlign('left').run()"
        >
          <v-icon size="18">mdi-format-align-left</v-icon>
        </v-btn>
        <v-btn
          :class="{ 'is-active': editor.isActive({ textAlign: 'center' }) }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Centralizar"
          @click="editor.chain().focus().setTextAlign('center').run()"
        >
          <v-icon size="18">mdi-format-align-center</v-icon>
        </v-btn>
        <v-btn
          :class="{ 'is-active': editor.isActive({ textAlign: 'right' }) }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Alinhar à direita"
          @click="editor.chain().focus().setTextAlign('right').run()"
        >
          <v-icon size="18">mdi-format-align-right</v-icon>
        </v-btn>
      </div>

      <div class="rich-editor__toolbar-divider" />

      <div class="rich-editor__toolbar-group">
        <!-- Link -->
        <v-btn
          :class="{ 'is-active': editor.isActive('link') }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Inserir link"
          @click="insertLink"
        >
          <v-icon size="18">mdi-link</v-icon>
        </v-btn>
        <!-- Image -->
        <v-btn
          class="toolbar-btn" icon size="small" variant="text"
          title="Inserir imagem"
          @click="insertImage"
        >
          <v-icon size="18">mdi-image</v-icon>
        </v-btn>
        <!-- Audio -->
        <v-btn
          class="toolbar-btn" icon size="small" variant="text"
          title="Inserir áudio (URL)"
          @click="insertAudio"
        >
          <v-icon size="18">mdi-music</v-icon>
        </v-btn>
        <!-- Code -->
        <v-btn
          :class="{ 'is-active': editor.isActive('code') }"
          class="toolbar-btn" icon size="small" variant="text"
          title="Código"
          @click="editor.chain().focus().toggleCode().run()"
        >
          <v-icon size="18">mdi-code-tags</v-icon>
        </v-btn>
        <!-- Undo/Redo -->
        <v-btn
          class="toolbar-btn" icon size="small" variant="text"
          title="Desfazer"
          :disabled="!editor.can().undo()"
          @click="editor.chain().focus().undo().run()"
        >
          <v-icon size="18">mdi-undo</v-icon>
        </v-btn>
        <v-btn
          class="toolbar-btn" icon size="small" variant="text"
          title="Refazer"
          :disabled="!editor.can().redo()"
          @click="editor.chain().focus().redo().run()"
        >
          <v-icon size="18">mdi-redo</v-icon>
        </v-btn>
      </div>
    </div>

    <!-- Editor content -->
    <editor-content :editor="editor" class="rich-editor__content" />
  </div>
</template>

<script setup lang="ts">
import { watch, onBeforeUnmount } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'

const props = defineProps<{
  modelValue: string
  placeholder?: string
  rows?: number
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    StarterKit,
    Underline,
    Image.configure({ inline: false, allowBase64: true }),
    Link.configure({ openOnClick: false }),
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Placeholder.configure({ placeholder: props.placeholder || 'Descreva a situação-problema aqui...' }),
  ],
  onUpdate() {
    emit('update:modelValue', editor.value?.getHTML() || '')
  },
})

// Sync external changes
watch(() => props.modelValue, (val) => {
  if (editor.value && editor.value.getHTML() !== val) {
    editor.value.commands.setContent(val)
  }
})

onBeforeUnmount(() => editor.value?.destroy())

function insertLink() {
  const url = prompt('URL do link:')
  if (url) {
    editor.value?.chain().focus().setLink({ href: url }).run()
  }
}

function insertImage() {
  const url = prompt('URL da imagem:')
  if (url) {
    editor.value?.chain().focus().setImage({ src: url }).run()
  }
}

function insertAudio() {
  const url = prompt('URL do áudio (mp3, ogg, etc):')
  if (url) {
    const html = `<audio controls src="${url}" style="width:100%;margin:8px 0;"></audio>`
    editor.value?.chain().focus().insertContent(html).run()
  }
}
</script>

<style scoped>
.rich-editor {
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.2s ease;
  margin-bottom: 16px;
}
.rich-editor:focus-within {
  border-color: rgb(var(--v-theme-primary));
}

.rich-editor__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.rich-editor__toolbar-group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.rich-editor__toolbar-divider {
  width: 1px;
  height: 24px;
  background: rgba(255, 255, 255, 0.12);
  margin: 0 6px;
}

.toolbar-btn {
  opacity: 0.65;
  transition: opacity 0.15s, background 0.15s;
  border-radius: 6px !important;
}
.toolbar-btn:hover {
  opacity: 1;
  background: rgba(255,255,255,0.08) !important;
}
.toolbar-btn.is-active {
  opacity: 1;
  background: rgba(var(--v-theme-primary), 0.2) !important;
  color: rgb(var(--v-theme-primary)) !important;
}
</style>

<style>
/* Global styles for editor content (not scoped) */
.rich-editor__content .ProseMirror {
  min-height: 200px;
  padding: 16px;
  outline: none;
  font-size: 14px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.87);
}
.rich-editor__content .ProseMirror p.is-editor-empty:first-child::before {
  color: rgba(255, 255, 255, 0.3);
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}
.rich-editor__content .ProseMirror h2 {
  font-size: 1.4em;
  font-weight: 700;
  margin: 16px 0 8px;
}
.rich-editor__content .ProseMirror h3 {
  font-size: 1.2em;
  font-weight: 600;
  margin: 12px 0 6px;
}
.rich-editor__content .ProseMirror ul,
.rich-editor__content .ProseMirror ol {
  padding-left: 24px;
  margin: 8px 0;
}
.rich-editor__content .ProseMirror blockquote {
  border-left: 3px solid rgb(var(--v-theme-primary));
  padding-left: 16px;
  margin: 12px 0;
  opacity: 0.8;
}
.rich-editor__content .ProseMirror code {
  background: rgba(255,255,255,0.06);
  border-radius: 4px;
  padding: 2px 6px;
  font-family: monospace;
  font-size: 13px;
}
.rich-editor__content .ProseMirror img {
  max-width: 100%;
  border-radius: 8px;
  margin: 8px 0;
}
.rich-editor__content .ProseMirror a {
  color: rgb(var(--v-theme-primary));
  text-decoration: underline;
}
</style>
