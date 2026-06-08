import type { PipelineData, PipelineNode, DeviceStatus, Position3D } from '@/types'
import { useSceneStore } from '@/store/scene'
import { SceneBuilder } from '@/three/factory/SceneBuilder'

export interface TopologyNode {
  id: string
  name: string
  position: Position3D
  type: string
  status: DeviceStatus
  pipelineIds: string[]
  upstreamNodeIds: string[]
  downstreamNodeIds: string[]
}

export interface TopologyConnection {
  fromNodeId: string
  toNodeId: string
  pipelineId: string
  status: DeviceStatus
}

export class PipelineTopologyManager {
  private store: ReturnType<typeof useSceneStore>
  private sceneBuilder: SceneBuilder
  private nodes: Map<string, TopologyNode> = new Map()
  private connections: TopologyConnection[] = []
  private highlightedNodeId: string | null = null
  private highlightedUpstream: Set<string> = new Set()
  private highlightedDownstream: Set<string> = new Set()

  constructor(sceneBuilder: SceneBuilder) {
    this.store = useSceneStore()
    this.sceneBuilder = sceneBuilder
  }

  buildTopology(): void {
    this.nodes.clear()
    this.connections = []

    for (const pipeline of this.store.pipelineList) {
      this.buildPipelineTopology(pipeline)
    }

    this.connectPipelines()
  }

  private buildPipelineTopology(pipeline: PipelineData): void {
    if (pipeline.nodes.length === 0) return

    for (let i = 0; i < pipeline.nodes.length; i++) {
      const node = pipeline.nodes[i]
      
      if (!this.nodes.has(node.id)) {
        const topologyNode: TopologyNode = {
          id: node.id,
          name: node.name,
          position: node.position,
          type: node.type,
          status: node.status,
          pipelineIds: [pipeline.id],
          upstreamNodeIds: [],
          downstreamNodeIds: []
        }
        this.nodes.set(node.id, topologyNode)
      } else {
        const existingNode = this.nodes.get(node.id)!
        if (!existingNode.pipelineIds.includes(pipeline.id)) {
          existingNode.pipelineIds.push(pipeline.id)
        }
      }

      if (i > 0) {
        const prevNode = pipeline.nodes[i - 1]
        const connection: TopologyConnection = {
          fromNodeId: prevNode.id,
          toNodeId: node.id,
          pipelineId: pipeline.id,
          status: pipeline.status
        }
        this.connections.push(connection)

        const currentTopologyNode = this.nodes.get(node.id)!
        const prevTopologyNode = this.nodes.get(prevNode.id)!
        
        if (!currentTopologyNode.upstreamNodeIds.includes(prevNode.id)) {
          currentTopologyNode.upstreamNodeIds.push(prevNode.id)
        }
        if (!prevTopologyNode.downstreamNodeIds.includes(node.id)) {
          prevTopologyNode.downstreamNodeIds.push(node.id)
        }
      }
    }
  }

  private connectPipelines(): void {
    const nodeMap = new Map<string, TopologyNode>()
    
    for (const node of this.nodes.values()) {
      const key = `${node.position.x.toFixed(1)},${node.position.y.toFixed(1)},${node.position.z.toFixed(1)}`
      
      if (nodeMap.has(key)) {
        const existingNode = nodeMap.get(key)!
        this.mergeNodes(existingNode, node)
      } else {
        nodeMap.set(key, node)
      }
    }
  }

  private mergeNodes(mainNode: TopologyNode, mergeNode: TopologyNode): void {
    for (const pipelineId of mergeNode.pipelineIds) {
      if (!mainNode.pipelineIds.includes(pipelineId)) {
        mainNode.pipelineIds.push(pipelineId)
      }
    }
  }

  highlightNode(nodeId: string): void {
    this.clearHighlight()
    this.highlightedNodeId = nodeId

    const node = this.nodes.get(nodeId)
    if (!node) return

    const upstream = this.getUpstreamNodes(nodeId)
    const downstream = this.getDownstreamNodes(nodeId)

    for (const upstreamId of upstream) {
      this.highlightedUpstream.add(upstreamId)
      this.highlightNodeVisual(upstreamId, 'upstream')
    }

    for (const downstreamId of downstream) {
      this.highlightedDownstream.add(downstreamId)
      this.highlightNodeVisual(downstreamId, 'downstream')
    }

    this.highlightNodeVisual(nodeId, 'selected')

    for (const connection of this.connections) {
      const isUpstream = upstream.includes(connection.fromNodeId) || upstream.includes(connection.toNodeId)
      const isDownstream = downstream.includes(connection.fromNodeId) || downstream.includes(connection.toNodeId)
      
      if (isUpstream || isDownstream) {
        this.highlightPipelineConnection(connection, isUpstream ? 'upstream' : 'downstream')
      }
    }
  }

  clearHighlight(): void {
    for (const nodeId of this.highlightedUpstream) {
      this.resetNodeVisual(nodeId)
    }
    for (const nodeId of this.highlightedDownstream) {
      this.resetNodeVisual(nodeId)
    }
    if (this.highlightedNodeId) {
      this.resetNodeVisual(this.highlightedNodeId)
    }

    this.highlightedUpstream.clear()
    this.highlightedDownstream.clear()
    this.highlightedNodeId = null

    for (const pipeline of this.store.pipelineList) {
      this.sceneBuilder.updatePipelineStatus(pipeline.id, pipeline.status)
    }
  }

  private getUpstreamNodes(nodeId: string): string[] {
    const upstream: string[] = []
    const visited = new Set<string>()
    
    const dfs = (id: string) => {
      if (visited.has(id)) return
      visited.add(id)
      
      const node = this.nodes.get(id)
      if (!node) return
      
      for (const upstreamId of node.upstreamNodeIds) {
        if (!visited.has(upstreamId)) {
          upstream.push(upstreamId)
          dfs(upstreamId)
        }
      }
    }
    
    dfs(nodeId)
    return upstream
  }

  private getDownstreamNodes(nodeId: string): string[] {
    const downstream: string[] = []
    const visited = new Set<string>()
    
    const dfs = (id: string) => {
      if (visited.has(id)) return
      visited.add(id)
      
      const node = this.nodes.get(id)
      if (!node) return
      
      for (const downstreamId of node.downstreamNodeIds) {
        if (!visited.has(downstreamId)) {
          downstream.push(downstreamId)
          dfs(downstreamId)
        }
      }
    }
    
    dfs(nodeId)
    return downstream
  }

  private highlightNodeVisual(nodeId: string, type: 'selected' | 'upstream' | 'downstream'): void {
    const colors = {
      selected: 0xff0000,
      upstream: 0x00ff00,
      downstream: 0x0088ff
    }
  }

  private resetNodeVisual(nodeId: string): void {
  }

  private highlightPipelineConnection(connection: TopologyConnection, type: 'upstream' | 'downstream'): void {
    const pipeline = this.store.pipelines.get(connection.pipelineId)
    if (pipeline) {
      const highlightColor = type === 'upstream' ? 0x00ff00 : 0x0088ff
    }
  }

  getNode(nodeId: string): TopologyNode | undefined {
    return this.nodes.get(nodeId)
  }

  getAllNodes(): TopologyNode[] {
    return Array.from(this.nodes.values())
  }

  getConnections(): TopologyConnection[] {
    return this.connections
  }

  findNodeByName(name: string): TopologyNode | undefined {
    for (const node of this.nodes.values()) {
      if (node.name.includes(name)) {
        return node
      }
    }
    return undefined
  }

  getNodesByType(type: string): TopologyNode[] {
    return Array.from(this.nodes.values()).filter(n => n.type === type)
  }

  getNodesByStatus(status: DeviceStatus): TopologyNode[] {
    return Array.from(this.nodes.values()).filter(n => n.status === status)
  }

  setNodeStatus(nodeId: string, status: DeviceStatus): void {
    const node = this.nodes.get(nodeId)
    if (node) {
      node.status = status

      if (status === 'alarm' || status === 'warning') {
        this.highlightNode(nodeId)
      }
    }
  }

  getPath(fromNodeId: string, toNodeId: string): string[] | null {
    const queue: string[][] = [[fromNodeId]]
    const visited = new Set<string>([fromNodeId])

    while (queue.length > 0) {
      const path = queue.shift()!
      const currentNodeId = path[path.length - 1]

      if (currentNodeId === toNodeId) {
        return path
      }

      const node = this.nodes.get(currentNodeId)
      if (!node) continue

      for (const downstreamId of node.downstreamNodeIds) {
        if (!visited.has(downstreamId)) {
          visited.add(downstreamId)
          queue.push([...path, downstreamId])
        }
      }
    }

    return null
  }

  dispose(): void {
    this.nodes.clear()
    this.connections = []
    this.highlightedUpstream.clear()
    this.highlightedDownstream.clear()
  }
}
