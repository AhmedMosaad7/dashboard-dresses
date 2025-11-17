import { Search } from "lucide-react";
import { Input } from "./input";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useState, useEffect } from "react";

export default function SearchInput({ value, onChange , placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
    const [search, setSearch] = useState(value);
    const debouncedValue = useDebounce(search, 500);
    useEffect(() => {
        if(debouncedValue !==''){
            onChange(debouncedValue);
        }else{
            onChange('');
        }
    }, [debouncedValue, onChange]);
    return (
    <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={placeholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            className="pl-10"
          />
        </div>
      </div>
    );
}