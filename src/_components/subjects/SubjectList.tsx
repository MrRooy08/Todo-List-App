import type { Subject } from '@/slice/subjectSlice'
import SubjectItem from './SubjectItem'

function SubjectList({ subjects = [], handleDeleteSubject, handleEditSubject }: { subjects: Subject[], handleDeleteSubject: (subjectId: number) => void, handleEditSubject: (subject: Subject) => void }) {
 
   return (
        <div className="flex gap-6">
            <div className="w-full gap-3">
                <div className="grid gap-4 cursor-pointer">
                    {subjects.map((subject) => (
                        <SubjectItem
                            key={subject.id}
                            subject={subject}
                            handleEditSubject={handleEditSubject}
                            handleDeleteSubject={handleDeleteSubject}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}

export default SubjectList