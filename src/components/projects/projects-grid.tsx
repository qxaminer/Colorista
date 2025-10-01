'use client'

import * as React from 'react'
import { Plus, Image, Clock, Palette } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'

interface Project {
  id: string
  name: string
  thumbnail?: string
  colorCount: number
  createdAt: Date
  updatedAt: Date
}

export function ProjectsGrid() {
  const [projects] = React.useState<Project[]>([
    {
      id: '1',
      name: 'Sunset Painting',
      colorCount: 8,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-16'),
    },
    {
      id: '2', 
      name: 'Ocean Blues',
      colorCount: 12,
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-12'),
    },
    {
      id: '3',
      name: 'Forest Greens',
      colorCount: 15,
      createdAt: new Date('2024-01-08'),
      updatedAt: new Date('2024-01-09'),
    }
  ])

  const createNewProject = () => {
    // TODO: Implement project creation
    console.log('Creating new project...')
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
          <Image className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No projects yet
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
          Start by capturing or uploading an image to create your first color project.
        </p>
        <Button onClick={createNewProject} className="bg-primary-600 hover:bg-primary-700">
          <Plus className="h-4 w-4 mr-2" />
          Create Project
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Create New Project Button */}
      <Button
        onClick={createNewProject}
        variant="outline"
        className="w-full h-20 border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950 transition-colors"
      >
        <div className="flex flex-col items-center space-y-2">
          <Plus className="h-6 w-6" />
          <span className="text-sm font-medium">New Project</span>
        </div>
      </Button>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => (
          <Card key={project.id} className="card-hover cursor-pointer">
            <div className="p-4">
              {/* Project Thumbnail */}
              <div className="aspect-video bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 rounded-lg mb-3 flex items-center justify-center">
                {project.thumbnail ? (
                  <img
                    src={project.thumbnail}
                    alt={project.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="flex flex-col items-center space-y-2 text-gray-400">
                    <Image className="h-8 w-8" />
                    <span className="text-xs">No image</span>
                  </div>
                )}
              </div>

              {/* Project Info */}
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900 dark:text-white truncate">
                  {project.name}
                </h4>
                
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Palette className="h-3 w-3" />
                    <span>{project.colorCount} colors</span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatDate(project.updatedAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

