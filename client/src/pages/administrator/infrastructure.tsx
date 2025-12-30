// High-level React UI structure for University Classroom & Routine Management
// Tech stack: React + TypeScript + Vite + Tailwind + shadcn/ui

/*
PAGES OVERVIEW
1. Auth
2. Dashboard (Role-based)
3. Infrastructure Management
4. Academic Structure
5. User & Role Management
6. Routine Management
7. Student / Teacher Views
*/

// -----------------------------
// INFRASTRUCTURE MANAGEMENT (BUILDINGS → FLOORS → ROOMS)
// -----------------------------

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"

// -----------------------------
// TYPES
// -----------------------------

export type Building = {
  id: number
  name: string
  code: string
}

export type Floor = {
  id: number
  floorNumber: number
  buildingId: number
}

export type Room = {
  id: number
  roomCode: string
  roomType: string
  capacity: number
  floorId: number
}

// -----------------------------
// BUILDINGS PAGE
// -----------------------------

export default function BuildingsPage() {
  const [buildings, setBuildings] = useState<Building[]>([])
  const [name, setName] = useState("")
  const [code, setCode] = useState("")

  const addBuilding = () => {
    setBuildings([...buildings, { id: Date.now(), name, code }])
    setName("")
    setCode("")
  }

  return (
    <Card>
      <CardHeader>Buildings</CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <Input placeholder="Building Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} />
          <Button onClick={addBuilding}>Add</Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Code</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {buildings.map((b) => (
              <TableRow key={b.id}>
                <TableCell>{b.name}</TableCell>
                <TableCell>{b.code}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

// -----------------------------
// FLOORS PAGE
// -----------------------------

export function FloorsPage({ buildingId }: { buildingId: number }) {
  const [floors, setFloors] = useState<Floor[]>([])
  const [floorNumber, setFloorNumber] = useState("")

  const addFloor = () => {
    setFloors([...floors, { id: Date.now(), floorNumber: Number(floorNumber), buildingId }])
    setFloorNumber("")
  }

  return (
    <Card>
      <CardHeader>Floors</CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <Input placeholder="Floor No" value={floorNumber} onChange={(e) => setFloorNumber(e.target.value)} />
          <Button onClick={addFloor}>Add Floor</Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Floor Number</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {floors.map((f) => (
              <TableRow key={f.id}>
                <TableCell>{f.floorNumber}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

// -----------------------------
// ROOMS PAGE
// -----------------------------

export function RoomsPage({ floorId }: { floorId: number }) {
  const [rooms, setRooms] = useState<Room[]>([])
  const [roomCode, setRoomCode] = useState("")
  const [roomType, setRoomType] = useState("CLASSROOM")
  const [capacity, setCapacity] = useState("")

  const addRoom = () => {
    setRooms([
      ...rooms,
      {
        id: Date.now(),
        roomCode,
        roomType,
        capacity: Number(capacity),
        floorId,
      },
    ])
    setRoomCode("")
    setCapacity("")
  }

  return (
    <Card>
      <CardHeader>Rooms</CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-2 mb-4">
          <Input placeholder="Room Code" value={roomCode} onChange={(e) => setRoomCode(e.target.value)} />
          <Input placeholder="Type (CLASSROOM/LAB)" value={roomType} onChange={(e) => setRoomType(e.target.value)} />
          <Input placeholder="Capacity" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          <Button onClick={addRoom}>Add Room</Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Room</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Capacity</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rooms.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.roomCode}</TableCell>
                <TableCell>{r.roomType}</TableCell>
                <TableCell>{r.capacity}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

// -----------------------------
// END OF INFRASTRUCTURE MANAGEMENT
// -----------------------------
// -----------------------------
