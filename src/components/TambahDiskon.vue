<script setup>
import { ref, defineEmits, defineProps } from 'vue'
import { watch } from 'vue'

const emit = defineEmits(['close', 'savediskon'])

const namaDiskon = ref('')
const nilaiDiskon = ref('')
const tipeDiskon = ref('%')

const props = defineProps({
  diskonList: {
    type: Array,
    default: () => []
  },
  diskonList: Array,
  outlet: String,
  editingDiskon: {
    type: Object,
    default: null
  },
  apiUrl: {
    type: String,
    required: true
  }
})

const errors = ref({
  nama: '',
  nilai: ''
})

async function simpanDiskon() {
  errors.value.nama = ''
  errors.value.nilai = ''

  if (namaDiskon.value.trim() === '') {
    errors.value.nama = 'Nama diskon tidak boleh kosong.'
  }

  const namaDuplikat = props.diskonList.some(d =>
    d.nama?.toLowerCase() === namaDiskon.value.trim().toLowerCase() &&
    d.outlet === props.outlet &&
    (!props.editingDiskon || d._id !== props.editingDiskon._id)
  )

  if (namaDuplikat) {
    errors.value.nama = 'Nama diskon sudah digunakan, silahkan gunakan nama lain.'
  }

  if (!nilaiDiskon.value || Number(nilaiDiskon.value) <= 0) {
    errors.value.nilai = 'Diskon tidak boleh kosong dan harus lebih besar dari 0.'
  }

  if (!errors.value.nama && !errors.value.nilai) {
    const dataDiskon = {
      nama: namaDiskon.value,
      nilai: Number(nilaiDiskon.value),
      tipe: tipeDiskon.value,
      outlet: props.outlet
    }

    try {
      if (props.editingDiskon) {
        // UPDATE MODE
        const res = await fetch(`${props.apiUrl}/${props.editingDiskon._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(dataDiskon)
        })

        if (!res.ok) throw new Error('Gagal mengupdate data')
        emit('savediskon', `${dataDiskon.nama} berhasil diupdate.`)
      } else {
        // ADD MODE
        const res = await fetch('/api/diskon', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataDiskon)
        })

        if (!res.ok) throw new Error('Gagal menyimpan data')

        emit('savediskon', `${dataDiskon.nama} berhasil disimpan.`)
      }
    } catch (err) {
      console.error(err)
      alert('Terjadi kesalahan saat menyimpan diskon.')
    }
  }
}


watch(
  () => props.editingDiskon,
  (newVal) => {
    if (newVal) {
      namaDiskon.value = newVal.nama
      nilaiDiskon.value = newVal.nilai
      tipeDiskon.value = newVal.tipe
    } else {
      namaDiskon.value = ''
      nilaiDiskon.value = ''
      tipeDiskon.value = '%'
    }
  },
  { immediate: true }
)

async function hapusDiskon() {
  if (!props.editingDiskon) return

  const konfirmasi = confirm(`Yakin ingin menghapus diskon "${props.editingDiskon.nama}"?`)
  if (!konfirmasi) return

  try {
    const res = await fetch(`/api/diskon/${props.editingDiskon._id}`, {
      method: 'DELETE'
    })

    if (!res.ok) throw new Error('Gagal menghapus data')

    emit('savediskon', `${props.editingDiskon.nama} berhasil dihapus.`)
    emit('close')
  } catch (err) {
    console.error(err)
    alert('Terjadi kesalahan saat menghapus diskon.')
  }
}
</script>

<template>
  <!-- Modal Overlay -->
  <div class="modal-overlay" @click="emit('close')"></div>

  <!-- Modal Container -->
  <div class="modal-container">
    <header class="modal-header">
      <h2>{{ props.editingDiskon ? 'Ubah Diskon' : 'Tambah Diskon' }}</h2>
      <button class="btn-close" @click="emit('close')" aria-label="Close modal">×</button>
    </header>

    <form @submit.prevent="simpanDiskon" novalidate>
      <!-- Nama Diskon -->
      <div class="form-floating-group" :class="{ error: errors.nama }">
        <input id="nama" type="text" v-model="namaDiskon" placeholder=" " autocomplete="off" required />
        <label for="nama">Nama Diskon</label>
        <p v-if="errors.nama" class="error-msg">{{ errors.nama }}</p>
      </div>

      <!-- Diskon -->
      <div class="form-floating-group diskon-group" :class="{ error: errors.nilai }">
        <input id="nilai" type="number" v-model.number="nilaiDiskon" min="0"
          :placeholder="tipeDiskon === '%' ? '0' : 'Rp'" required />
        <label for="nilai">Diskon</label>

        <div class="toggle-buttons" role="radiogroup" aria-label="Tipe Diskon">
          <button type="button" :class="{ active: tipeDiskon === '%' }" @click.prevent="tipeDiskon = '%'">
            %
          </button>
          <button type="button" :class="{ active: tipeDiskon === 'Rp' }" @click.prevent="tipeDiskon = 'Rp'">
            Rp
          </button>
        </div>

      </div>
      <p v-if="errors.nilai" class="error-msg">{{ errors.nilai }}</p>
      <div class="form-buttons">
        <button v-if="props.editingDiskon" type="button" class="btn-delete" @click="hapusDiskon">
          Hapus
        </button>

        <button class="btn-submit" type="submit">
          Simpan
        </button>
      </div>
    </form>
  </div>
</template>