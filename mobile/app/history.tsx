import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
  Image,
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
  const [openMenuImageId, setOpenMenuImageId] = useState<string | null>(null)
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
    setOpenMenuImageId(null)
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
      <View style={{ flex: 1 }}>
        {loading && (
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <ActivityIndicator size="large" />
          </View>
        )}

        {!loading && errorMessage && (
          <Text
            style={{
              color: 'red',
              fontSize: 16,
              margin: 12,
            }}
          >
            {errorMessage}
          </Text>
        )}

        {!loading && !errorMessage && (
          <FlatList
            data={history}
            keyExtractor={(item) => item.image_id}
            removeClippedSubviews={false}
            CellRendererComponent={({ children, item, style, ...props }) => {
              const imageItem = item as ImagePrediction

              return (
                <View
                  {...props}
                  style={[
                    style,
                    {
                      zIndex: openMenuImageId === imageItem.image_id ? 999 : 1,
                      elevation:
                        openMenuImageId === imageItem.image_id ? 999 : 1,
                      overflow: 'visible',
                    },
                  ]}
                >
                  {children}
                </View>
              )
            }}
            renderItem={({ item }) => (
              <PredictionResultCard
                item={item}
                onAction={openImageAction}
                isMenuVisible={openMenuImageId === item.image_id}
                onToggleMenu={() =>
                  setOpenMenuImageId((prev) =>
                    prev === item.image_id ? null : item.image_id
                  )
                }
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: 16,
              paddingBottom: 120,
            }}
            ListEmptyComponent={
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: '#555',
                    fontSize: 16,
                  }}
                >
                  No history found.
                </Text>
              </View>
            }
          />
        )}
      </View>

      {history.length > 0 && (
        <Pressable
          onPress={() => setModalMode('clear-history')}
          style={{
            position: 'absolute',
            bottom: 80, // sits above footer
            right: 24,
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: '#dc2626',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999,
            elevation: 999,
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: 4,
            },
            shadowOpacity: 0.3,
            shadowRadius: 6,
          }}
        >
          <Image
            source={require('@/assets/images/delete-history.png')}
            style={{
              width: 32,
              height: 32,
              tintColor: '#fff',
            }}
            resizeMode="contain"
          />
        </Pressable>
      )}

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
