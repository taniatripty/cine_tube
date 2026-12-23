"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Clapperboard } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { getAllMedia, getMediaById } from "@/services/media.services"
import {
  createEpisodeAction,
  type CreateEpisodeActionResult,
} from "@/services/episode.services"

type SeriesOption = {
  id: string
  title: string
  type: string
}

type SeasonOption = {
  id: string
  seasonNumber: number
  title: string | null
}

export default function CreateEpisodePage() {
  const [isPending, setIsPending] = useState(false)
  const [result, setResult] = useState<CreateEpisodeActionResult | null>(null)
  const [series, setSeries] = useState<SeriesOption[]>([])
  const [seasons, setSeasons] = useState<SeasonOption[]>([])
  const [selectedSeriesId, setSelectedSeriesId] = useState("")
  const [isLoadingSeries, setIsLoadingSeries] = useState(true)
  const [isLoadingSeasons, setIsLoadingSeasons] = useState(false)
  const [selectionError, setSelectionError] = useState("")

  useEffect(() => {
    const loadSeries = async () => {
      try {
        const response = await getAllMedia<SeriesOption[]>({
          type: "SERIES",
          limit: "100",
        })
        setSeries(
          (response.data ?? []).filter((item) => item.type === "SERIES"),
        )
      } catch (error) {
        console.error("Failed to load series:", error)
        setSelectionError("Unable to load series.")
        toast.error("Unable to load series")
      } finally {
        setIsLoadingSeries(false)
      }
    }

    void loadSeries()
  }, [])

  useEffect(() => {
    if (!selectedSeriesId) {
      return
    }

    let cancelled = false

    const loadSeasons = async () => {
      try {
        const response = await getMediaById<{
          seasons?: SeasonOption[] | null
        }>(selectedSeriesId)
        if (!cancelled) {
          setSeasons(response.data?.seasons ?? [])
        }
      } catch (error) {
        console.error("Failed to load seasons:", error)
        if (!cancelled) {
          setSelectionError("Unable to load seasons.")
          toast.error("Unable to load seasons")
        }
      } finally {
        if (!cancelled) {
          setIsLoadingSeasons(false)
        }
      }
    }

    void loadSeasons()

    return () => {
      cancelled = true
    }
  }, [selectedSeriesId])

  const handleSeriesChange = (seriesId: string) => {
    setSelectedSeriesId(seriesId)
    setSeasons([])
    setSelectionError("")
    setIsLoadingSeasons(Boolean(seriesId))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setResult(null)

    const form = event.currentTarget
    const formData = new FormData(form)
    const seasonId = String(formData.get("seasonId") ?? "").trim()
    const episodeNumberValue = String(
      formData.get("episodeNumber") ?? "",
    ).trim()
    const episodeNumber = Number(episodeNumberValue)
    const title = String(formData.get("title") ?? "").trim()
    const synopsis = String(formData.get("synopsis") ?? "").trim()
    const runtimeValue = String(formData.get("runtime") ?? "").trim()
    const runtime = runtimeValue ? Number(runtimeValue) : undefined
    const thumbnailUrl = String(formData.get("thumbnailUrl") ?? "").trim()
    const videoUrl = String(formData.get("videoUrl") ?? "").trim()
    const thumbnailValue = formData.get("thumbnailFile")
    const thumbnailFile =
      thumbnailValue instanceof File && thumbnailValue.size > 0
        ? thumbnailValue
        : null

    if (!seasonId || !title) {
      const message = "A season and episode title are required."
      setResult({
        success: false,
        message,
      })
      toast.error("Unable to create episode", { description: message })
      return
    }

    if (
      !episodeNumberValue ||
      !Number.isInteger(episodeNumber) ||
      episodeNumber <= 0
    ) {
      const message = "Episode number must be a positive whole number."
      setResult({
        success: false,
        message,
      })
      toast.error("Unable to create episode", { description: message })
      return
    }

    if (
      runtime !== undefined &&
      (!Number.isInteger(runtime) || runtime <= 0)
    ) {
      const message = "Runtime must be a positive whole number."
      setResult({
        success: false,
        message,
      })
      toast.error("Unable to create episode", { description: message })
      return
    }

    setIsPending(true)
    try {
      const actionResult = await createEpisodeAction(
        {
          seasonId,
          episodeNumber,
          title,
          ...(synopsis ? { synopsis } : {}),
          ...(runtime !== undefined ? { runtime } : {}),
          ...(!thumbnailFile && thumbnailUrl
            ? { thumbnail: thumbnailUrl }
            : {}),
          ...(videoUrl ? { videoUrl } : {}),
        },
        thumbnailFile,
      )
      setResult(actionResult)

      if (actionResult.success) {
        toast.success("Episode created", { description: actionResult.message })
        form.reset()
        setSelectedSeriesId("")
      } else {
        toast.error("Could not create episode", {
          description: actionResult.message,
        })
      }
    } catch (error) {
      console.error("Create episode form submission failed:", error)
      const message =
        error instanceof Error
          ? `Unable to submit the episode details: ${error.message}`
          : "Unable to submit the episode details. Please try again."
      setResult({
        success: false,
        message,
      })
      toast.error("Could not create episode", { description: message })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <main className="flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-600/20 bg-red-600/10 px-3 py-1.5 text-sm font-medium text-red-600">
            <Clapperboard className="size-4" aria-hidden="true" />
            Episode management
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Create episode
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Add an episode to an existing season.
          </p>
        </header>

        <form
          className="space-y-6 rounded-2xl border bg-card p-5 sm:p-7"
          onSubmit={handleSubmit}
        >
          {result && (
            <p
              className={
                result.success
                  ? "rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
                  : "rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              }
              role={result.success ? "status" : "alert"}
            >
              {result.message}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="episode-series-id">Series</Label>
            <select
              id="episode-series-id"
              required
              value={selectedSeriesId}
              disabled={isLoadingSeries || series.length === 0}
              onChange={(event) => handleSeriesChange(event.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="" disabled>
                {isLoadingSeries
                  ? "Loading series..."
                  : series.length === 0
                    ? "No series available"
                    : "Select a series"}
              </option>
              {series.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="episode-season-id">Season</Label>
            <select
              id="episode-season-id"
              key={selectedSeriesId}
              name="seasonId"
              required
              defaultValue=""
              disabled={
                !selectedSeriesId ||
                isLoadingSeasons ||
                seasons.length === 0
              }
              className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="" disabled>
                {isLoadingSeasons
                  ? "Loading seasons..."
                  : !selectedSeriesId
                    ? "Select a series first"
                    : seasons.length === 0
                      ? "No seasons available"
                      : "Select a season"}
              </option>
              {seasons.map((season) => (
                <option key={season.id} value={season.id}>
                  Season {season.seasonNumber}
                  {season.title ? ` - ${season.title}` : ""}
                </option>
              ))}
            </select>
            {selectionError && (
              <p className="text-sm text-destructive">{selectionError}</p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="episode-number">Episode number</Label>
              <Input
                id="episode-number"
                name="episodeNumber"
                type="number"
                min="1"
                step="1"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="episode-runtime">Runtime (minutes)</Label>
              <Input
                id="episode-runtime"
                name="runtime"
                type="number"
                min="1"
                step="1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="episode-title">Title</Label>
            <Input
              id="episode-title"
              name="title"
              placeholder="Episode title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="episode-synopsis">Synopsis</Label>
            <Textarea
              id="episode-synopsis"
              name="synopsis"
              className="min-h-28"
              placeholder="Optional episode synopsis"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="episode-thumbnail-file">Thumbnail image</Label>
            <Input
              id="episode-thumbnail-file"
              name="thumbnailFile"
              type="file"
              accept="image/*"
            />
            <Label htmlFor="episode-thumbnail-url">Or use a thumbnail URL</Label>
            <Input
              id="episode-thumbnail-url"
              name="thumbnailUrl"
              type="url"
              placeholder="https://"
            />
            <p className="text-sm text-muted-foreground">
              If both are provided, the uploaded image is used.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="episode-video-url">Video URL</Label>
            <Input
              id="episode-video-url"
              name="videoUrl"
              type="url"
              placeholder="https://"
            />
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Creating episode..." : "Create episode"}
          </Button>
        </form>
      </div>
    </main>
  )
}