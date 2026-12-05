import { useState } from "react"
import type { SavedRecord } from "@/api/records"
import { useRecords } from "./workspaceRepository"
import type { WorkspaceUser } from "./useWorkspaceViewModel"

export function useRecordsViewModel(user: WorkspaceUser) {
  const { records, save, remove } = useRecords(user.owner, user.token)
  const [editing, setEditing] = useState<SavedRecord | null>(null)
  const [open, setOpen] = useState(false)
  const [failure, setFailure] = useState("")
  function begin(record?: SavedRecord) {
    setFailure("")
    setEditing(record ?? null)
    setOpen(true)
  }
  async function submit(
    type: string,
    name: string,
    values: Record<string, string>
  ) {
    setFailure("")
    try {
      await save.mutateAsync({
        id: editing?.id,
        type,
        values: { name, values },
      })
      setOpen(false)
    } catch {
      setFailure(
        "Не удалось сохранить запись. Проверьте данные и попробуйте ещё раз."
      )
    }
  }
  async function discard(id: string) {
    setFailure("")
    try {
      await remove.mutateAsync(id)
    } catch {
      setFailure("Не удалось удалить запись. Попробуйте ещё раз.")
    }
  }
  return {
    records,
    editing,
    open,
    close: () => {
      setOpen(false)
      setFailure("")
    },
    begin,
    failure,
    submit,
    discard,
    saving: save.isPending,
    removing: remove.isPending,
  }
}
