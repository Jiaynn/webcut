import { Upload, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { useAssetStore } from '@/stores/assetStore';

const { Dragger } = Upload;

export function AssetUploader() {
  const { addAsset } = useAssetStore();

  const handleUpload = async (file: File) => {
    try {
      await addAsset(file);
      message.success(`${file.name} 上传成功`);
    } catch (error) {
      message.error(`${file.name} 上传失败`);
    }
    return false; // 阻止默认上传行为
  };

  return (
    <Dragger
      name="file"
      multiple
      accept="video/*"
      beforeUpload={handleUpload}
      showUploadList={false}
      style={{ margin: '20px' }}
    >
      <p className="ant-upload-drag-icon">
        <InboxOutlined />
      </p>
      <p className="ant-upload-text">点击或拖拽视频文件到此区域</p>
      <p className="ant-upload-hint">支持单个或批量上传</p>
    </Dragger>
  );
}
