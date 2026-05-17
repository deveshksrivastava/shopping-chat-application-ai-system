type ProductProps = {
    id?: string;
    myid?: string;
}

type ColorProps = {
    p_color?: string;
    s_color?: string;
    width?: number;
    height?: number;
    angle?: number;
}

const FolderDashIcon     = () => {
    return (
        <svg width="20" height="15" viewBox="0 0 20 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 1H1V14H19V4H11L8 1Z" stroke="black" stroke-width="2" stroke-linejoin="round"/>
            <path d="M2 14H4" stroke="white" stroke-width="2" stroke-linejoin="round"/>
            <path d="M6 14H8" stroke="white" stroke-width="2" stroke-linejoin="round"/>
            <path d="M0 12H2" stroke="white" stroke-width="2" stroke-linejoin="round"/>
            <path d="M0 8H2" stroke="white" stroke-width="2" stroke-linejoin="round"/>
        </svg>
    );
}

const FileIconHorizontalSchema = (props: ColorProps) => {
    const { p_color } = props;

    return (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 5V0.5H10.5L16 6V17.5H3" stroke={p_color} stroke-linejoin="round"/>
            <path d="M10 12H1V14H10V12Z" stroke={p_color}/>
            <rect x="1" y="12" width="2" height="2" fill={p_color}/>
            <path d="M10 8H1V10H10V8Z" stroke={p_color}/>
            <rect x="1" y="8" width="2" height="2" fill={p_color}/>
        </svg>
    );
}

export {
    FolderDashIcon,
    FileIconHorizontalSchema  
}