interface Props {
    onSelect: (color: string) => void;
}

const colors = [
    { name: "Yellow", value: "yellow", hex: "#fef08a" },
    { name: "Pink", value: "pink", hex: "#fbcfe8" },
    { name: "Green", value: "green", hex: "#bbf7d0" },
    { name: "Blue", value: "blue", hex: "#bfdbfe" },
    { name: "Gray", value: "gray", hex: "#e5e7eb" },
];

const BackgroundPicker = ({ onSelect }: Props) => {
    return (
        <div className="Toolbar-Palette" >
            {colors.map((color) => (
                <button
                    key={color.value}
                    type="button"
                    title={color.name}
                    aria-label={`Background color ${color.name}`}
                    className="Toolbar-Swatch"
                    style={{ backgroundColor: color.hex }}
                    onClick={() => onSelect(color.value)}
                />
            ))}
        </div>
    );
};

export default BackgroundPicker;