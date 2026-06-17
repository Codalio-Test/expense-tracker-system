import React, { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { Textarea } from "../components/ui/textarea";
import { useModelIndex, useModelCreate, useModelUpdate, useModelDelete, useBaseOwnerId } from "@rhino-project/core/hooks";
import { useQueryClient } from "@tanstack/react-query";

export default function CategoriesManage() {
  const queryClient = useQueryClient();
  const baseOwnerId = useBaseOwnerId();
  const { resources: categoriesData, isPending: categoriesPending } = useModelIndex('category');
  const categories = categoriesData?.results ?? [];

  const [name, setName] = useState("");
  const [parent, setParent] = useState("none");
  const [color, setColor] = useState("#14B8A6");
  const [description, setDescription] = useState("");
  const [businessOnly, setBusinessOnly] = useState(false);

  const { mutate: createCategory } = useModelCreate('category', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['category'] });
      setName("");
      setParent("none");
      setColor("#14B8A6");
      setDescription("");
      setBusinessOnly(false);
    }
  });

  const { mutate: updateCategory } = useModelUpdate('category', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['category'] });
    }
  });

  const { mutate: deleteCategory } = useModelDelete('category', {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['category'] });
    }
  });

  const handleCreateCategory = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: any = {
      name,
      color,
      description,
      business_only: businessOnly,
      organization_id: baseOwnerId
    };
    if (parent !== "none") {
      payload.parent_id = parseInt(parent);
    }
    createCategory(payload);
  };

  const handleRename = (id: number, currentName: string) => {
    const newName = prompt("Enter new name:", currentName);
    if (newName && newName.trim() !== "") {
      updateCategory({ id, name: newName.trim() });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this category?")) {
      deleteCategory({ id });
    }
  };

  // Group categories into a tree structure (parent categories and their subcategories)
  const categoryTree = React.useMemo(() => {
    const parents = categories.filter((cat: any) => !cat.parent_id);
    return parents.map((parentCat: any) => {
      const children = categories.filter((cat: any) => cat.parent_id === parentCat.id);
      return {
        ...parentCat,
        children
      };
    });
  }, [categories]);

  if (categoriesPending) {
    return <div className="flex h-64 items-center justify-center">Loading categories...</div>;
  }

  return (
    <div className="w-full min-w-0 overflow-x-hidden bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Category Editor</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleCreateCategory}>
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" value={name} onChange={(event) => setName(event.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Parent Category</Label>
                  <Select value={parent} onValueChange={setParent}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose parent" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No parent</SelectItem>
                      {categories.filter((cat: any) => !cat.parent_id).map((cat: any) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="color">Color tag</Label>
                  <Input id="color" value={color} onChange={(event) => setColor(event.target.value)} placeholder="#14B8A6" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" value={description} onChange={(event) => setDescription(event.target.value)} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <p className="text-sm text-foreground">Business-only category</p>
                  <Switch checked={businessOnly} onCheckedChange={setBusinessOnly} />
                </div>
                <Button type="submit" className="w-full">Save Category</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Nested Category Tree</CardTitle>
            </CardHeader>
            <CardContent>
              {categoryTree.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  No categories found. Create one on the left.
                </div>
              ) : (
                <Accordion type="multiple" className="space-y-2">
                  {categoryTree.map((branch: any) => (
                    <AccordionItem key={branch.id} value={branch.id.toString()} className="rounded-lg border border-border px-3">
                      <AccordionTrigger className="hover:no-underline">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: branch.color || "hsl(var(--primary))" }}
                          />
                          <span>{branch.name}</span>
                          <Badge variant="secondary">{branch.children?.length || 0}</Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-2">
                        <div className="flex items-center justify-between bg-muted/30 px-3 py-2 rounded-md mb-2">
                          <span className="text-xs text-muted-foreground">Parent Category Actions</span>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleRename(branch.id, branch.name)}>Rename</Button>
                            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(branch.id)}>Delete</Button>
                          </div>
                        </div>
                        {branch.children?.map((child: any) => (
                          <div key={child.id} className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2 text-sm">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: child.color || "hsl(var(--primary))" }}
                              />
                              <span>{child.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleRename(child.id, child.name)}>Rename</Button>
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(child.id)}>Delete</Button>
                            </div>
                          </div>
                        ))}
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            const subName = prompt("Enter subcategory name:");
                            if (subName && subName.trim() !== "") {
                              createCategory({
                                name: subName.trim(),
                                parent_id: branch.id,
                                color: branch.color,
                                organization_id: baseOwnerId
                              });
                            }
                          }}
                        >
                          Add Subcategory
                        </Button>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}