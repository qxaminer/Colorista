'use client'

import { useState, useEffect, useCallback } from 'react'
import { db } from '@/lib/database'
import type { Project, ColorData, UserPreferences } from '@/types'

export function useDatabase() {
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    db.open()
      .then(() => setIsReady(true))
      .catch(setError)
  }, [])

  return { isReady, error, db }
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true)
      const recentProjects = await db.getRecentProjects(20)
      setProjects(recentProjects)
    } catch (err) {
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  }, [])

  const createProject = useCallback(async (projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const id = await db.createProject(projectData)
      await loadProjects() // Reload projects
      return id
    } catch (err) {
      setError(err as Error)
      throw err
    }
  }, [loadProjects])

  const deleteProject = useCallback(async (id: number) => {
    try {
      await db.projects.delete(id)
      await loadProjects()
    } catch (err) {
      setError(err as Error)
      throw err
    }
  }, [loadProjects])

  const toggleFavorite = useCallback(async (id: number) => {
    try {
      const project = await db.projects.get(id)
      if (project) {
        await db.projects.update(id, { isFavorite: !project.isFavorite })
        await loadProjects()
      }
    } catch (err) {
      setError(err as Error)
      throw err
    }
  }, [loadProjects])

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  return {
    projects,
    loading,
    error,
    createProject,
    deleteProject,
    toggleFavorite,
    refresh: loadProjects
  }
}

export function useUserPreferences() {
  const [preferences, setPreferences] = useState<UserPreferences | null>(null)
  const [loading, setLoading] = useState(true)

  const loadPreferences = useCallback(async () => {
    try {
      const prefs = await db.getUserPreferences()
      setPreferences(prefs)
    } catch (err) {
      console.error('Failed to load preferences:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const updatePreferences = useCallback(async (updates: Partial<UserPreferences>) => {
    try {
      await db.updateUserPreferences(updates)
      await loadPreferences()
    } catch (err) {
      console.error('Failed to update preferences:', err)
      throw err
    }
  }, [loadPreferences])

  useEffect(() => {
    loadPreferences()
  }, [loadPreferences])

  return {
    preferences,
    loading,
    updatePreferences
  }
}

