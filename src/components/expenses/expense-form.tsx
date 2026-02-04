import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar, DollarSign, Receipt, Users } from 'lucide-react';
import { Expense, ExpenseCategory, SpaceMember } from '@/types';

const mockCategories: ExpenseCategory[] = [
  { id: '1', name: 'Groceries', icon: '🛒', color: 'green' },
  { id: '2', name: 'Utilities', icon: '⚡', color: 'blue' },
  { id: '3', name: 'Dining', icon: '🍽️', color: 'orange' },
  { id: '4', name: 'Transport', icon: '🚗', color: 'purple' },
  { id: '5', name: 'Entertainment', icon: '🎮', color: 'pink' },
  { id: '6', name: 'Healthcare', icon: '🏥', color: 'red' },
  { id: '7', name: 'Other', icon: '📦', color: 'gray' }
];

interface ExpenseFormProps {
  spaceId: string;
  members: SpaceMember[];
  onSubmit: (data: Partial<Expense>) => Promise<void>;
  onCancel: () => void;
}

export function ExpenseForm({ spaceId, members, onSubmit, onCancel }: ExpenseFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    amount: '',
    paidBy: '',
    splitBetween: [] as string[],
    date: new Date().toISOString().split('T')[0],
    categoryId: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await onSubmit({
        spaceId,
        title: formData.title,
        description: formData.description,
        amount: parseFloat(formData.amount),
        currency: 'USD',
        paidBy: formData.paidBy,
        splitBetween: formData.splitBetween.length > 0 ? formData.splitBetween : members.map(m => m.userId),
        date: new Date(formData.date).toISOString(),
        category: mockCategories.find(c => c.id === formData.categoryId)
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMemberToggle = (memberId: string) => {
    setFormData(prev => ({
      ...prev,
      splitBetween: prev.splitBetween.includes(memberId)
        ? prev.splitBetween.filter(id => id !== memberId)
        : [...prev.splitBetween, memberId]
    }));
  };

  const selectedCategory = mockCategories.find(c => c.id === formData.categoryId);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Add New Expense
        </CardTitle>
        <CardDescription>
          Record an expense and split it among space members
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title & Description */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Grocery shopping, Electric bill"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Add more details about this expense..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount">Amount *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  className="pl-9"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="date">Date *</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="date"
                  type="date"
                  className="pl-9"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  required
                />
              </div>
            </div>
          </div>

          {/* Category */}
          <div>
            <Label htmlFor="category">Category</Label>
            <Select value={formData.categoryId} onValueChange={(value) => setFormData(prev => ({ ...prev, categoryId: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category">
                  {selectedCategory && (
                    <div className="flex items-center gap-2">
                      <span>{selectedCategory.icon}</span>
                      <span>{selectedCategory.name}</span>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {mockCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <span>{category.icon}</span>
                      <span>{category.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Paid By */}
          <div>
            <Label htmlFor="paidBy">Paid By *</Label>
            <Select value={formData.paidBy} onValueChange={(value) => setFormData(prev => ({ ...prev, paidBy: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Who paid for this expense?" />
              </SelectTrigger>
              <SelectContent>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.userId}>
                    <div className="flex items-center gap-2">
                      <span>{member.name}</span>
                      {member.role === 'owner' && (
                        <Badge variant="secondary" className="text-xs">Owner</Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Split Between */}
          <div>
            <Label>Split Between *</Label>
            <div className="mt-2 space-y-2">
              <div className="flex items-center gap-2 mb-3">
                <Users className="h-4 w-4" />
                <span className="text-sm text-muted-foreground">
                  Select members to split this expense with
                </span>
                <Badge variant="outline">
                  {formData.splitBetween.length === 0 ? 'All' : `${formData.splitBetween.length} selected`}
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                {members.map((member) => (
                  <div key={member.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`member-${member.id}`}
                      checked={formData.splitBetween.length === 0 || formData.splitBetween.includes(member.userId)}
                      onChange={() => handleMemberToggle(member.userId)}
                      className="h-4 w-4"
                    />
                    <Label htmlFor={`member-${member.id}`} className="flex items-center gap-2 cursor-pointer">
                      <span>{member.name}</span>
                      <span className="text-sm text-muted-foreground">({member.email})</span>
                      {member.role === 'owner' && (
                        <Badge variant="secondary" className="text-xs">Owner</Badge>
                      )}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? 'Adding...' : 'Add Expense'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}