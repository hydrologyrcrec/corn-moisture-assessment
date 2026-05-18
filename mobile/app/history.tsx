import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native'

import PredictionResultCard from '@/src/components/PredictionResultCard'
import ActionConfirmModal from '@/src/components/ui/ActionConfirmModal'
import {
  addImageDescription,
  deleteAllImages,
  deleteImageDescription,
  deleteImageRecord,
  editImageDescription,
  fetchPredictionHistory,
} from '@/src/services/api/imageApi'
import { ImagePrediction } from '@/src/types/image'

type ModalMode =
  | null
  | 'add-description'
  | 'edit-description'
  | 'delete-description'
  | 'delete-image'
  | 'clear-history'

export default function HistoryScreen() {
  const [history, setHistory] = useState<ImagePrediction[]>([])
  const [selectedImage, setSelectedImage] = useState<ImagePrediction | null>(
    null
  )
  const [modalMode, setModalMode] = useState<ModalMode>(null)
  const [descriptionInput, setDescriptionInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function loadHistory() {
    try {
      setLoading(true)
      const data = await fetchPredictionHistory()
      setHistory(data)
      setErrorMessage(null)
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  function openImageAction(
    mode: Exclude<ModalMode, null | 'clear-history'>,
    item: ImagePrediction
  ) {
    setSelectedImage(item)
    setModalMode(mode)

    if (mode === 'edit-description') {
      setDescriptionInput(item.image_desc ?? '')
    } else {
      setDescriptionInput('')
    }
  }

  function closeModal() {
    setModalMode(null)
    setSelectedImage(null)
    setDescriptionInput('')
  }

  async function handleConfirm() {
    try {
      setActionLoading(true)

      if (modalMode === 'add-description' && selectedImage) {
        await addImageDescription(selectedImage.image_id, descriptionInput)
      }

      if (modalMode === 'edit-description' && selectedImage) {
        await editImageDescription(selectedImage.image_id, descriptionInput)
      }

      if (modalMode === 'delete-description' && selectedImage) {
        await deleteImageDescription(selectedImage.image_id)
      }

      if (modalMode === 'delete-image' && selectedImage) {
        await deleteImageRecord(selectedImage.image_id)
      }

      if (modalMode === 'clear-history') {
        await deleteAllImages()
      }

      closeModal()
      await loadHistory()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Action failed.')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#fff',
        paddingHorizontal: 12,
        paddingBottom: 100,
      }}
    >
      {history.length > 0 && (
        <View
          style={{
            paddingTop: 14,
            paddingHorizontal: 8,
            flexDirection: 'row',
            justifyContent: 'flex-end',
          }}
        >
          <Pressable
            onPress={() => setModalMode('clear-history')}
            disabled={history.length === 0}
            style={{
              backgroundColor: '#dc2626',
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderRadius: 12,
              opacity: history.length === 0 ? 0.4 : 1,
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '800' }}>
              Clear History
            </Text>
          </Pressable>
        </View>
      )}

      <View style={{ flex: 1 }}>
        {loading && <ActivityIndicator size="large" />}

        {!loading && errorMessage && (
          <Text style={{ color: 'red', fontSize: 16, margin: 12 }}>
            {errorMessage}
          </Text>
        )}

        {!loading && !errorMessage && (
          <FlatList
            data={history}
            keyExtractor={(item) => item.image_id}
            renderItem={({ item }) => (
              <PredictionResultCard item={item} onAction={openImageAction} />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: 16,
              paddingHorizontal: 8,
              paddingBottom: 120,
            }}
            ListEmptyComponent={
              <Text
                style={{
                  textAlign: 'center',
                  color: '#555',
                  marginTop: 20,
                  fontSize: 16,
                }}
              >
                No history found.
              </Text>
            }
          />
        )}
      </View>

      <ActionConfirmModal
        visible={modalMode !== null}
        title={getModalTitle(modalMode)}
        message={getModalMessage(modalMode)}
        showInput={
          modalMode === 'add-description' || modalMode === 'edit-description'
        }
        inputValue={descriptionInput}
        inputPlaceholder="Add Description"
        confirmLabel={getConfirmLabel(modalMode)}
        confirmDanger={
          modalMode === 'delete-description' ||
          modalMode === 'delete-image' ||
          modalMode === 'clear-history'
        }
        loading={actionLoading}
        onChangeInput={setDescriptionInput}
        onCancel={closeModal}
        onConfirm={handleConfirm}
      />
    </View>
  )
}

function getModalTitle(mode: ModalMode) {
  switch (mode) {
    case 'add-description':
      return 'Add Description'
    case 'edit-description':
      return 'Edit Description'
    case 'delete-description':
      return 'Delete Description'
    case 'delete-image':
      return 'Delete Image'
    case 'clear-history':
      return 'Clear History'
    default:
      return ''
  }
}

function getModalMessage(mode: ModalMode) {
  switch (mode) {
    case 'delete-description':
      return 'Are you sure you want to delete this description?'
    case 'delete-image':
      return 'Are you sure you want to delete this image?'
    case 'clear-history':
      return 'Are you sure you want to delete all image history from this device?'
    default:
      return undefined
  }
}

function getConfirmLabel(mode: ModalMode) {
  switch (mode) {
    case 'add-description':
      return 'Add Description'
    case 'edit-description':
      return 'Edit Description'
    case 'delete-description':
      return 'Delete Description'
    case 'delete-image':
      return 'Delete Image'
    case 'clear-history':
      return 'Clear History'
    default:
      return 'Confirm'
  }
}
