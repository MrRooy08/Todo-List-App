import Header from '@/_components/Header'
import SubjectList from '@/_components/subjects/SubjectList'
import { Button } from '@/components/ui/button'
import type { Subject } from '@/slice/subjectSlice'
import type { RootState } from '@/store/store'
import { useSelector } from 'react-redux'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Save } from 'lucide-react'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { addSubject, removeSubject, updateSubject } from '@/slice/subjectSlice'


const colorOptions = [
    "#3b82f6",
    "#ef4444",
    "#10b981",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
    "#f97316",
    "#6366f1",
    "#14b8a6",
    "#f43f5e",
]

function Setting() {
    const [isSubjectDialogOpen, setIsSubjectDialogOpen] = useState(false)
    const [editingSubject, setEditingSubject] = useState<Subject | null>(null)
    const dispatch = useDispatch()
    const [newSubject, setNewSubject] = useState({
        id: 0,
        code: "",
        name: "",
        color: "#3b82f6",
    })

    const handleSubjectClick = (subject: Subject) => {
        setEditingSubject(subject)
        setNewSubject({ ...subject })
        setIsSubjectDialogOpen(true)
    }
    const subjects = useSelector((state: RootState) => {
        console.log('Redux state:', state)
        console.log('Subjects from state:', state.subjects)
        return state.subjects.subjects || []
    })

    const handleAddSubject = () => {
        if (editingSubject) {
            dispatch(updateSubject({
                ...editingSubject,
                ...newSubject
            }))
        } else {
            dispatch(addSubject({
                ...newSubject,
                id: Date.now()
            }))
        }
        setNewSubject({ id: 0, code: "", name: "", color: "#3b82f6" })
        setEditingSubject(null)
        setIsSubjectDialogOpen(false)
    }

    const handleDeleteSubject = (subjectId: number) => {
        dispatch(removeSubject(subjectId))
    }

    const handleEditSubject = (subject: Subject) => {
        setEditingSubject(subject)
        setNewSubject({ ...subject })
        setIsSubjectDialogOpen(true)
      } 

    const resetDialogs = () => {
        setEditingSubject(null)
        setNewSubject({ id: 0, code: "", name: "", color: "#3b82f6" })
    }

    console.log(subjects)
    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <Header />
            <div className="container mx-auto px-4 py-8 max-w-7xl gap-3">
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-3xl font-bold text-foreground mb-2">Subjects Management</h2>
                            <p className="text-muted-foreground">Manage your subjects</p>
                        </div>
                        <Dialog
                            open={isSubjectDialogOpen}
                            onOpenChange={(open) => {
                                setIsSubjectDialogOpen(open)
                                if (!open) resetDialogs()
                            }}
                        >
                            <DialogTrigger asChild>
                                <Button className="bg-primary hover:bg-primary/90 cursor-pointer">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Subject
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[400px]">
                                <DialogHeader>
                                    <DialogTitle>{editingSubject ? "Edit Subject" : "Add New Subject"}</DialogTitle>
                                    <DialogDescription>
                                        {editingSubject ? "Update the subject information" : "Create a new subject for your courses"}
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="subject-code">Subject Code</Label>
                                        <Input
                                            id="subject-code"
                                            value={newSubject.code}
                                            onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value.toUpperCase() })}
                                            placeholder="e.g., CTDL, LTW"
                                            maxLength={10}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="subject-name">Subject Name</Label>
                                        <Input
                                            id="subject-name"
                                            value={newSubject.name}
                                            onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                                            placeholder="e.g., Cấu trúc dữ liệu"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Color</Label>
                                        <div className="flex gap-2 flex-wrap">
                                            {colorOptions.map((color) => (
                                                <button
                                                    type="button"
                                                    key={color}
                                                    onClick={() => setNewSubject({ ...newSubject, color })}
                                                    className={`w-8 h-8 rounded-full border-2 transition-all ${newSubject.color === color ? "border-foreground scale-110" : "border-border"
                                                        }`}
                                                    style={{ backgroundColor: color }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsSubjectDialogOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleAddSubject} disabled={!newSubject.code || !newSubject.name} className="cursor-pointer">
                                        <Save className="w-4 h-4 mr-2" />
                                        {editingSubject ? "Update" : "Add"} Subject
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>

                </div>
                <SubjectList subjects={subjects} handleEditSubject={handleEditSubject} handleDeleteSubject={handleDeleteSubject} />
            </div>
        </div  >
    )
}

export default Setting