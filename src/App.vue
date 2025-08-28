<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import TambahDiskon from './components/TambahDiskon.vue'
import HapusDiskon from './components/HapusDiskon.vue'

const defaultAPI = {
  'Kopi Anak Bangsa': 'https://crudcrud.com/api/e58bfb8060eb4d94a26f85f72f623a72',
  'Kopi Nusantara': 'https://crudcrud.com/api/e58bfb8060eb4d94a26f85f72f623a72',
  'Kopi Senja': 'https://crudcrud.com/api/e58bfb8060eb4d94a26f85f72f623a72',
}

const apiUrls = ref({ ...defaultAPI })
const diskonList = ref([])
const search = ref('')
const outlet = ref('Kopi Anak Bangsa')
const showModal = ref(false)
const message = ref('')
const isLoading = ref(false)
const editingDiskon = ref(null)
const selectedDiskonIds = ref([])
const showDeleteModal = ref(false)
const diskonToDelete = ref([])
const customUrl = ref('')
const showApiUrlModal = ref(false)
const tempApiUrl = ref('')

function loadCustomUrls() {
  const stored = localStorage.getItem('custom_api_urls')
  if (stored) {
    try {
      const parsed = JSON.parse(stored)
      apiUrls.value = { ...defaultAPI, ...parsed }
    } catch (err) {
      console.error('Gagal parse API URL dari localStorage')
    }
  }
}

function saveCustomUrl(outletName, url) {
  const stored = JSON.parse(localStorage.getItem('custom_api_urls') || '{}')
  stored[outletName] = url
  localStorage.setItem('custom_api_urls', JSON.stringify(stored))
  apiUrls.value[outletName] = url
}

onMounted(() => {
  loadCustomUrls()
  customUrl.value = apiUrls.value[outlet.value] || defaultAPI[outlet.value] || ''
  fetchDiskon()
})

watch(outlet, (val) => {
  customUrl.value = apiUrls.value[val] || defaultAPI[val] || ''
  fetchDiskon()
})

function tambahDiskon() {
  editingDiskon.value = null
  showModal.value = true
}

function editDiskon(diskon) {
  editingDiskon.value = { ...diskon }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

async function fetchDiskon() {
  isLoading.value = true
  try {
    let url = apiUrls.value[outlet.value]
    if (!url) {
      console.warn('URL tidak ditemukan untuk outlet:', outlet.value)
      diskonList.value = []
      return
    }
    if (!url.endsWith('/diskon')) {
      url = url.replace(/\/+$/, '') + '/diskon'
    }
    const res = await axios.get(url)
    diskonList.value = res.data || []
  } catch (error) {
    console.error('Gagal ambil data diskon:', error)
    diskonList.value = []
  } finally {
    isLoading.value = false
  }
}

function updateApiUrl() {
  let trimmed = customUrl.value.trim()
  if (!trimmed.startsWith('http')) {
    alert('URL tidak valid. Harus diawali dengan http atau https.')
    return
  }
  if (!trimmed.endsWith('/diskon')) {
    trimmed = trimmed.replace(/\/+$/, '') + '/diskon'
  }

  saveCustomUrl(outlet.value, trimmed)
  fetchDiskon()
}

const filteredDiskon = computed(() => {
  let filtered = diskonList.value
  const query = search.value.trim().toLowerCase()

  if (query) {
    filtered = filtered.filter(d => d.nama.toLowerCase().includes(query))
  }

  if (outlet.value) {
    filtered = filtered.filter(d => d.outlet?.toLowerCase() === outlet.value.toLowerCase())
  }

  return filtered
})



function onDiskonTersimpan(namaDiskonBaru) {
  message.value = `${namaDiskonBaru} berhasil disimpan.`
  fetchDiskon()
  closeModal()
  setTimeout(() => message.value = '', 3000)
}

function clearSelection() {
  selectedDiskonIds.value = []
}

function openDeleteModal(selectedDiskons) {
  diskonToDelete.value = selectedDiskons
  showDeleteModal.value = true
}

function closeDeleteModal() {
  showDeleteModal.value = false
  diskonToDelete.value = []
}

async function confirmDelete() {
  try {
    const namaDiskonDihapus = diskonToDelete.value.map(d => d.nama).join(', ')
    for (const diskon of diskonToDelete.value) {
      await axios.delete(`/api/diskon/${diskon._id}`)
    }
    selectedDiskonIds.value = []
    closeDeleteModal()
    await fetchDiskon()
    message.value = `Diskon ${namaDiskonDihapus} berhasil dihapus.`
    setTimeout(() => message.value = '', 3000)
  } catch (error) {
    alert('Gagal menghapus diskon')
    console.error(error)
  }
}

const isAllSelected = computed(() =>
  filteredDiskon.value.length > 0 &&
  filteredDiskon.value.every(d => selectedDiskonIds.value.includes(d._id))
)

function toggleSelectAll(event) {
  const isChecked = event.target.checked
  selectedDiskonIds.value = isChecked
    ? filteredDiskon.value.map(d => d._id)
    : []
}

function openApiUrlModal() {
  tempApiUrl.value = apiUrls.value[outlet.value] || defaultAPI[outlet.value] || ''
  showApiUrlModal.value = true
}

function closeApiUrlModal() {
  showApiUrlModal.value = false
}

function saveApiUrl() {
  let trimmed = tempApiUrl.value.trim()
  if (!trimmed.startsWith('http')) {
    alert('URL tidak valid. Harus diawali dengan http atau https.')
    return
  }
  if (!trimmed.endsWith('/diskon')) {
    trimmed = trimmed.replace(/\/+$/, '') + '/diskon'
  }

  saveCustomUrl(outlet.value, trimmed)
  showApiUrlModal.value = false
  fetchDiskon()
}
</script>

<template>
  <div class="page-container">
    <div v-if="message" class="notification success">{{ message }}</div>
    <header>
      <h2 class="title">Daftar Diskon</h2>
    </header>

    <div class="info" v-if="filteredDiskon.length > 0">
      Total jumlah diskon: {{ filteredDiskon.length }}
    </div>

    <div class="controls">
      <input v-model="search" type="search" placeholder="Cari diskon" class="search-input"
        v-if="filteredDiskon.length > 0" />

      <div class="dropdown-with-icon">
        <button @click="openApiUrlModal" class="btn-edit">
          <img src="./assets/store-icon.png" alt="Store Icon" class="store-icon" />
        </button>
        <select v-model="outlet" class="outlet-select">
          <option disabled value="">Pilih Outlet</option>
          <option value="Kopi Anak Bangsa">Kopi Anak Bangsa</option>
          <option value="Kopi Nusantara">Kopi Nusantara</option>
          <option value="Kopi Senja">Kopi Senja</option>
        </select>
      </div>

      <!-- Text input for dynamic API URL -->
      <template v-if="showApiUrlModal">
        <div class="modal-overlay" @click.self="closeApiUrlModal">
          <div class="modal-container">
            <h3>Atur API URL untuk {{ outlet }}</h3>
            <input v-model="tempApiUrl" type="text" placeholder="Masukkan API URL" style="width: 100%; padding: 8px;" />
            <div style="margin-top: 10px; text-align: right;">
              <button @click="closeApiUrlModal" class="btn-cancel" style="margin-right: 10px;">Batal</button>
              <button @click="saveApiUrl" class="btn-add">Simpan</button>
            </div>
          </div>
        </div>
      </template>



      <template v-if="filteredDiskon.length > 0">
        <template v-if="selectedDiskonIds.length === 0">
          <button class="btn-add upper" @click="tambahDiskon">+ Tambah diskon</button>
        </template>
        <template v-else>
          <div class="bulk-actions">
            <button @click="clearSelection" class="btn-cancel">Batalkan</button>
            <button class="btn-danger"
              @click="openDeleteModal(diskonList.filter(d => selectedDiskonIds.includes(d._id)))">
              Hapus
            </button>
          </div>
        </template>
      </template>
    </div>

    <div class="card">
      <template v-if="isLoading">
        <p class="loading-text">Loading data diskon...</p>
      </template>

      <template v-else-if="filteredDiskon.length > 0">
        <table class="table-optimal">
          <thead>
            <tr>
              <th>
                <label class="checkbox-wrapper">
                  <input type="checkbox" :checked="isAllSelected" @change="toggleSelectAll" />
                  <span class="checkmark"></span>
                </label>
                Nama Diskon
              </th>
              <th>Nilai Diskon</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="diskon in filteredDiskon" :key="diskon._id">
              <td>
                <label class="checkbox-wrapper">
                  <input type="checkbox" :value="diskon._id" v-model="selectedDiskonIds" />
                  <span class="checkmark"></span>
                </label>
                {{ diskon.nama }}
              </td>
              <td>{{ diskon.tipe === 'Rp' ? 'Rp' : '' }} {{ diskon.nilai }}{{ diskon.tipe === '%' ? '%' : '' }}</td>
              <td class="action-cell">
                <button @click="editDiskon(diskon)" class="btn-edit">
                  <img src="./assets/edit.png" alt="Edit" class="icon-pencil" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </template>

      <template v-else>
        <div class="empty-state">
          <img src="./assets/discount.jpg" alt="discount illustration" class="illustration" />
          <h3>Belum Ada Diskon</h3>
          <p>Coba ketik nama diskon lainnya atau tambah yang baru.</p>
          <button class="btn-add" @click="tambahDiskon">+ Tambah diskon</button>
        </div>
      </template>
    </div>

    <div v-if="showModal" class="modal-overlay">
      <TambahDiskon :diskonList="diskonList" :outlet="outlet" :editingDiskon="editingDiskon" :apiUrl="apiUrls[outlet]"
        @close="closeModal" @savediskon="onDiskonTersimpan" />
    </div>

    <div v-if="showDeleteModal" class="modal-overlay">
      <HapusDiskon :diskonToDelete="diskonToDelete" @close="closeDeleteModal" @confirm="confirmDelete" />
    </div>

    <footer>
      <p>2024 © PT Nusantara Berkah Digital</p>
    </footer>
  </div>
</template>
