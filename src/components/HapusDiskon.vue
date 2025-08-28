<script setup>
import { defineEmits, defineProps } from 'vue'

const emit = defineEmits(['close', 'confirm'])

const props = defineProps({
  diskonToDelete: {
    type: Array,
    required: true
  }
})

function close() {
  emit('close')
}

function confirm() {
  emit('confirm')
}
</script>

<template>
  <div class="modal-overlay" @click.self="close">
    <div class="modal-container small" @click.stop>
      <header class="modal-header">
        <h2>Hapus Diskon</h2>
        <button class="btn-close" @click="close" aria-label="Close modal">×</button>
      </header>

      <p>
        Apakah Anda yakin ingin menghapus diskon
        <strong>
          {{ diskonToDelete.length === 1
            ? diskonToDelete[0].nama
            : diskonToDelete.length + ' diskon'
          }}
        </strong>?
      </p>
      <ul>
        <li>Diskon yang dihapus tidak bisa dikembalikan lagi.</li>
      </ul>

      <div class="modal-actions">
        <button class="btn-cancel" @click="close">Batalkan</button>
        <button class="btn-danger" @click="confirm">Hapus</button>
      </div>
    </div>
  </div>
</template>
