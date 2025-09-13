import { Card, CardContent } from "@/components/ui/card"
import type { Subject } from "@/slice/subjectSlice";
import { Button } from "@/components/ui/button"
import { Edit, Trash2 } from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function SubjectItem({ subject, handleDeleteSubject, handleEditSubject }:
    { subject: Subject, handleDeleteSubject: (id: number) => void, handleEditSubject: (subject: Subject) => void }) {
    return (
        <div>
            <Card
                key={subject.id}
                className="border-border transition-all hover:shadow-md"
            >
                <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: subject.color }} />
                            <div className="flex flex-col">
                                <h2 className="text-lg font-semibold text-foreground">{subject.code}</h2>
                                <p className="text-muted-foreground">{subject.name}</p>
                            </div>
                        </div>
                        <div>
                            <Button variant="ghost" size="sm" onClick={() => handleEditSubject(subject)} className="h-8 w-8 p-0">
                                <Edit className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Bạn có chắc chắn muốn xoá subject này?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Hành động này không thể hoàn tác. Subject sẽ bị xoá vĩnh viễn khỏi danh sách.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                                        <AlertDialogAction
                                            className="bg-destructive hover:bg-destructive/70 text-destructive-foreground"
                                            onClick={() => handleDeleteSubject(subject.id)}
                                        >
                                            Xoá
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}